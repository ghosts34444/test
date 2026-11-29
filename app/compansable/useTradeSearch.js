import Fuse from 'fuse.js'

export const normalizeText = (value) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/ё/g, 'е')
    .replace(/[‑–—−]/g, '-')
    .replace(/\s+/g, ' ')

export const removeNotes = (value) =>
  normalizeText(value)
    .replace(/^>\s*/, '')
    .replace(/\s*\(конвертация запрещена\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

export const stripQuantity = (value) =>
  removeNotes(value)
    .replace(/\s+\d+(?:[.,]\d+)?\s*[xхkк]\s*$/i, '')
    .trim()

export const stripParentheses = (value) =>
  removeNotes(value)
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const BAN_MARK_RE = /\s*\(конвертация\s+запрещена\)\s*/gi
const RATE_PRICE_RE = /^(\d+(?:[.,]\d+)?\s*[кk]\s*\d+(?:[.,]\d+)?)\s*(?:\(([^)]*)\))?\s*$/i
const QTY_DISPLAY_RE = /^(.*?)\s+(\d+(?:[.,]\d+)?)\s*([xхkк])\s*(?:\(([^)]*)\))?\s*$/i

export const parseTradeDisplay = (raw) => {
  const original = String(raw ?? '')
    .replace(/[‑–—−]/g, '-')
    .replace(/^>\s*/, '')
    .replace(/\s+/g, ' ')
    .trim()

  const banned = /\(конвертация\s+запрещена\)/i.test(original)
  const withoutBan = original.replace(BAN_MARK_RE, ' ').replace(/\s+/g, ' ').trim()

  const rateMatch = withoutBan.match(RATE_PRICE_RE)
  if (rateMatch) {
    return {
      raw: original,
      name: rateMatch[1].replace(/\s+/g, ' ').trim(),
      qty: null,
      qtyNum: null,
      note: rateMatch[2]?.trim() || null,
      banned,
      isRate: true,
      cleanKey: ''
    }
  }

  const qtyMatch = withoutBan.match(QTY_DISPLAY_RE)
  if (qtyMatch) {
    const name = qtyMatch[1].trim()
    const numStr = qtyMatch[2].replace(',', '.')
    const unit = qtyMatch[3].toLowerCase()
    const isK = unit === 'k' || unit === 'к'
    const numVal = parseFloat(numStr)
    const qtyNum = Number.isFinite(numVal) ? (isK ? numVal * 1000 : numVal) : null

    return {
      raw: original,
      name,
      qty: isK ? `${qtyMatch[2]}k` : `×${qtyMatch[2]}`,
      qtyNum,
      note: qtyMatch[4]?.trim() || null,
      banned,
      isRate: false,
      cleanKey: normalizeText(name)
    }
  }

  return {
    raw: original,
    name: withoutBan,
    qty: null,
    qtyNum: 1,
    note: null,
    banned,
    isRate: false,
    cleanKey: normalizeText(withoutBan)
  }
}

export const formatRussianCount = (count, forms = ['товар', 'товара', 'товаров']) => {
  const n = Math.abs(Number(count) || 0)
  const mod100 = n % 100
  const mod10 = n % 10
  if (mod100 >= 11 && mod100 <= 14) return `${n} ${forms[2]}`
  if (mod10 === 1) return `${n} ${forms[0]}`
  if (mod10 >= 2 && mod10 <= 4) return `${n} ${forms[1]}`
  return `${n} ${forms[2]}`
}

export const splitTradeAlternatives = (value) => {
  const text = String(value ?? '')
  let depth = 0
  let current = ''
  const parts = []

  for (const char of text) {
    if ('([{'.includes(char)) {
      depth++
    } else if (')]}'.includes(char)) {
      depth = Math.max(0, depth - 1)
    }

    if (char === '/' && depth === 0) {
      parts.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }

  parts.push(current.trim())

  return parts.filter(Boolean)
}

export const enrichTradeParts = (parts) => {
  if (!Array.isArray(parts) || parts.length < 2) {
    return parts ?? []
  }

  const last = parts[parts.length - 1]
  const lastWords = String(last).split(' ')
  const suffix = lastWords.slice(1).join(' ').trim()

  if (!suffix) {
    return parts
  }

  return parts.map((part, index) => {
    if (index === parts.length - 1) {
      return part
    }

    const words = String(part).split(' ')

    if (words.length === 1) {
      return `${part} ${suffix}`
    }

    return part
  })
}

const unique = (array) =>
  [...new Set(array.filter(Boolean))]

export const prepareItemForSearch = (item) => {
  const name = item?.name ?? ''
  const price = item?.price ?? ''

  const nameVariants = unique([
    name,
    normalizeText(name),
    removeNotes(name),
    stripQuantity(name),
    stripParentheses(name)
  ])

  const priceParts = enrichTradeParts(
    splitTradeAlternatives(price)
  )

  const priceVariants = priceParts.flatMap((part) =>
    unique([
      part,
      normalizeText(part),
      removeNotes(part),
      stripQuantity(part),
      stripParentheses(part)
    ])
  )

  const searchText = unique([
    ...nameVariants,
    ...priceVariants
  ]).join(' ')

  return {
    ...item,
    searchText
  }
}

export function filterItems(items = [], query = '') {
  const normalizedQuery = normalizeText(query)

  if (!normalizedQuery) {
    return items
  }

  const prepared = items.map(prepareItemForSearch)

  const fuse = new Fuse(prepared, {
    keys: [
      { name: 'name', weight: 0.6 },
      { name: 'searchText', weight: 0.4 }
    ],
    threshold: 0.32,
    ignoreLocation: true,
    minMatchCharLength: 1
  })

  return fuse.search(normalizedQuery).map(({ item }) => {
    const { searchText, ...rest } = item
    return rest
  })
}

export function filterTabs(tabs = {}, query = '') {
  const normalizedQuery = normalizeText(query)

  if (!normalizedQuery) {
    return tabs
  }

  const result = {}

  Object.entries(tabs).forEach(([key, tab]) => {
    const items = filterItems(tab.items ?? [], normalizedQuery)

    if (items.length > 0) {
      result[key] = {
        ...tab,
        items
      }
    }
  })

  return result
}
