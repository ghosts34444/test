import { computed } from 'vue'
import { UseTabs } from '~/compansable/tabs'
import { normalizeText } from '~/compansable/useTradeSearch'

const cleanStr = (s) => String(s ?? '')
    .replace(/[‑–—−]/g, '-')
    .replace(/\s+/g, ' ')
    .replace(/^>\s*/, '')
    .trim()

const toKey = (s) => normalizeText(s)

const COUNT_TAIL = /^(.*?)\s*(?:(\d+(?:[.,]\d+)?)\s*([xхkк])|([xхkк])\s*(\d+(?:[.,]\d+)?))\s*(?:\([^)]*\))?\s*$/i
const LONE_TAIL = /^(.*?)\s+([xхkк])\s*(?:\([^)]*\))?\s*$/i
const RATE_PRICE = /^\d+(?:[.,]\d+)?\s*[кk]\s*\d+/i   // "1 к 3" — обменник руд, не цена
const BAN_MARK = /конвертация\s+запрещена/i

// "Оловянный слиток 4Х" -> { label, key, qty: 4, raw }
const parseTrade = (raw) => {
    const cleaned = cleanStr(raw)
    let label = cleaned, qty = 1
    let m = cleaned.match(COUNT_TAIL)
    if (m) {
        label = m[1].trim()
        const num = parseFloat(String(m[2] ?? m[5]).replace(',', '.'))
        qty = (m[3] ?? m[4]).toLowerCase() === 'k' || (m[3] ?? m[4]).toLowerCase() === 'к' ? num * 1000 : num
    } else {
        m = cleaned.match(LONE_TAIL)
        if (m) {
            label = m[1].trim()
            qty = m[2].toLowerCase() === 'k' || m[2].toLowerCase() === 'к' ? 1000 : 1
        }
    }
    if (!Number.isFinite(qty) || qty <= 0) qty = 1
    return { label, key: toKey(label), qty, raw: cleaned }
}

// блок ⇄ 9 ресурсов: без этого иридий/таум/манасталь висят отдельными островами
const CRAFT_LINKS = [
    ['алмазный блок', 1, 'алмаз', 9],
    ['железный блок', 1, 'железный слиток', 9],
    ['золотой блок', 1, 'золотой слиток', 9],
    ['изумрудный блок', 1, 'изумруд', 9],
    ['угольный блок', 1, 'уголь', 9],
    ['блок лазурита', 1, 'лазурит', 9],
    ['блок краснокаменной пыли', 1, 'краснокаменная пыль', 9],
    ['блок редстоуна', 1, 'краснокаменная пыль', 9],
    ['блок таум-металла', 1, 'слиток таум-металла', 9],
    ['блок манастали', 1, 'манасталь', 9],
    ['блок элементия', 1, 'слиток элементия', 9],
]

export function useExchange() {
    const { data: tabsInfo, pending, error, refresh } = UseTabs()

    // Все моды — один граф: предмет = узел, обмен = ребро с коэффициентом
    const graph = computed(() => {
        const nodes = new Map()
        const adj = new Map()

        const ensureNode = (p, tab, banned = false) => {
            if (!nodes.has(p.key)) {
                nodes.set(p.key, {
                    key: p.key,
                    label: p.label,
                    raw: p.raw,
                    tab,
                    banned,
                    componentId: -1,
                    ironRate: null
                })
                adj.set(p.key, [])
            }
            return nodes.get(p.key)
        }
        const addEdge = (a, b, aq, bq, craft = false) => {
            adj.get(a.key).push({ to: b.key, rate: bq / aq, a: aq, b: bq, craft })
            adj.get(b.key).push({ to: a.key, rate: aq / bq, a: bq, b: aq, craft })
        }

        const trades = []
        for (const t of Object.values(tabsInfo.value ?? {})) {
            for (const item of t.items ?? []) {
                const priceRaw = cleanStr(item.price)
                if (RATE_PRICE.test(priceRaw)) continue
                const from = parseTrade(item.name)
                const to = parseTrade(item.price)
                if (!from.label || !to.label) continue
                trades.push({ from, to, tab: t.name, banned: BAN_MARK.test(priceRaw) })
            }
        }

        for (const tr of trades) ensureNode(tr.from, tr.tab, tr.banned)
        for (const tr of trades) {
            if (tr.banned) continue
            ensureNode(tr.to, tr.tab)
            addEdge(tr.from, tr.to, tr.from.qty, tr.to.qty)
        }
        for (const [a, aq, b, bq] of CRAFT_LINKS) {
            const ak = toKey(a)
            const bk = toKey(b)
            if (nodes.has(ak) && nodes.has(bk)) addEdge(nodes.get(ak), nodes.get(bk), aq, bq, true)
        }

        // Разметка компонент связности
        let compIdx = 0
        for (const node of nodes.values()) {
            if (node.componentId !== -1) continue
            const queue = [node.key]
            node.componentId = compIdx
            while (queue.length) {
                const cur = queue.shift()
                for (const edge of adj.get(cur) ?? []) {
                    const nxt = nodes.get(edge.to)
                    if (nxt && nxt.componentId === -1) {
                        nxt.componentId = compIdx
                        queue.push(edge.to)
                    }
                }
            }
            compIdx++
        }

        // Эквивалент 1 предмета в железных слитках для подсказки в выпадающем списке
        const ironKey = toKey('железный слиток')
        if (nodes.has(ironKey)) {
            const ironNode = nodes.get(ironKey)
            ironNode.ironRate = 1
            const queue = [ironKey]
            const seen = new Set([ironKey])
            while (queue.length) {
                const cur = queue.shift()
                const curRate = nodes.get(cur).ironRate
                for (const edge of adj.get(cur) ?? []) {
                    if (seen.has(edge.to)) continue
                    seen.add(edge.to)
                    // cur -> edge.to has edge.rate, meaning 1 cur = edge.rate * (edge.to)
                    // Therefore 1 (edge.to) = curRate / edge.rate iron
                    const target = nodes.get(edge.to)
                    target.ironRate = curRate / edge.rate
                    queue.push(edge.to)
                }
            }
        }

        const catalog = [...nodes.values()]
            .sort((a, b) => a.label.localeCompare(b.label, 'ru'))

        return { nodes, adj, catalog }
    })

    const catalog = computed(() => graph.value.catalog)

    // Кратчайшая цепочка обменов между двумя предметами (BFS)
    const findPath = (aKey, bKey) => {
        const { nodes, adj } = graph.value
        const normA = toKey(aKey)
        const normB = toKey(bKey)
        if (!nodes.has(normA) || !nodes.has(normB)) return null
        if (normA === normB) return { nodes: [nodes.get(normA)], edges: [] }

        const prev = new Map([[normA, null]])
        const queue = [normA]
        while (queue.length) {
            const cur = queue.shift()
            for (const edge of adj.get(cur) ?? []) {
                if (prev.has(edge.to)) continue
                prev.set(edge.to, { from: cur, edge })
                if (edge.to === normB) {
                    const pathNodes = [], pathEdges = []
                    let k = normB
                    while (k != null) {
                        pathNodes.unshift(nodes.get(k))
                        const p = prev.get(k)
                        if (!p) break
                        pathEdges.unshift(p.edge)
                        k = p.from
                    }
                    return { nodes: pathNodes, edges: pathEdges }
                }
                queue.push(edge.to)
            }
        }
        return null
    }

    return { catalog, findPath, pending, error, refresh }
}
