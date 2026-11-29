<template>
  <section class="calc-page">
    <header class="calc-header">
      <div class="calc-badge">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M16 3l4 4-4 4" />
          <path d="M20 7H4" />
          <path d="M8 21l-4-4 4-4" />
          <path d="M4 17h16" />
        </svg>
        Автоматический расчёт цепочек
      </div>
      <h1 class="calc-title">Калькулятор обмена</h1>
      <p class="calc-subtitle">
        Курсы и цепочки рассчитываются автоматически из таблицы варпов. Поддерживаются выражения вроде
        <code>64*3</code> или <code>(16+8)*2</code>.
      </p>
    </header>

    <!-- Состояние загрузки -->
    <div v-if="pending && !catalog.length" class="calc-skeleton">
      <div class="skeleton-grid">
        <div class="skeleton-panel"></div>
        <div class="skeleton-swap"></div>
        <div class="skeleton-panel"></div>
      </div>
      <div class="skeleton-result"></div>
    </div>

    <!-- Ошибка загрузки -->
    <div v-else-if="error && !catalog.length" class="empty-state">
      <p class="empty-title">Не удалось загрузить таблицу курсов</p>
      <button type="button" class="retry-btn" @click="refresh">Повторить загрузку</button>
    </div>

    <!-- Калькулятор -->
    <div v-else-if="catalog.length" class="calc">
      <div class="calc-grid">
        <div v-for="side in sides" :key="side" class="calc-panel" :class="`calc-panel--${side}`">
          <div class="panel-top">
            <span class="calc-label">{{ side === 'from' ? 'Отдаёте' : 'Получаете' }}</span>
            <span v-if="selected[side]" class="panel-mod">{{ selected[side].tab }}</span>
          </div>

          <!-- Селектор предмета -->
          <div class="picker">
            <button
              type="button"
              class="picker-selected"
              :aria-expanded="openSide === side"
              @click="togglePicker(side)"
            >
              <template v-if="selected[side]">
                <span class="slot-frame">
                  <NuxtImg class="item-png" :src="parseItem(selected[side].raw)" :alt="selected[side].label" />
                </span>
                <span class="picker-selected-copy">
                  <span class="picker-name">{{ selected[side].label }}</span>
                  <span v-if="selected[side].ironRate != null && selected[side].key !== 'железный слиток'" class="picker-iron">
                    1 шт. = {{ fmtRate(selected[side].ironRate) }} жел. сл.
                  </span>
                </span>
              </template>
              <span v-else class="picker-placeholder">Выберите предмет</span>

              <svg class="picker-caret" :class="{ open: openSide === side }" width="17" height="17"
                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            <!-- Выпадающий список / мобильная шторка -->
            <div v-if="openSide === side" class="picker-overlay" @click.self="closePicker">
              <div class="picker-dropdown" role="dialog" :aria-label="side === 'from' ? 'Выбор предмета (Отдаёте)' : 'Выбор предмета (Получаете)'">
                <div class="picker-drop-head">
                  <span>{{ side === 'from' ? 'Что отдаёте' : 'Что хотите получить' }}</span>
                  <button type="button" class="picker-close" aria-label="Закрыть список" @click="closePicker">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                      stroke-linecap="round" stroke-linejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div class="picker-search-wrap">
                  <input
                    ref="searchInputRef"
                    v-model="query"
                    class="picker-search"
                    type="text"
                    placeholder="Поиск предмета или мода..."
                    @keydown.esc="closePicker"
                    @keydown.enter.prevent="pickFirst(side)"
                  />
                  <button v-if="query" type="button" class="picker-query-clear" aria-label="Очистить" @click="query = ''">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                      stroke-linecap="round" stroke-linejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                <div class="picker-list">
                  <button
                    v-for="entry in filteredCatalog(side)"
                    :key="entry.key"
                    type="button"
                    class="picker-option"
                    :class="{
                      active: selected[side]?.key === entry.key,
                      'is-incompatible': isIncompatible(side, entry),
                      'is-banned': entry.banned
                    }"
                    @click="selectItem(side, entry)"
                  >
                    <span class="slot-frame slot-frame--sm">
                      <NuxtImg class="item-png item-png--sm" :src="parseItem(entry.raw)" :alt="entry.label" loading="lazy" />
                    </span>

                    <span class="picker-option-name">
                      <span class="option-title-row">
                        <span>{{ entry.label }}</span>
                      </span>
                      <small class="picker-option-mod">
                        {{ entry.tab }}
                        <template v-if="entry.ironRate != null && entry.key !== 'железный слиток'">
                          · ≈ {{ fmtRate(entry.ironRate) }} жел.
                        </template>
                      </small>
                    </span>

                    <span v-if="entry.banned" class="option-badge option-badge--ban">Запрещено</span>
                    <span v-else-if="isIncompatible(side, entry)" class="option-badge option-badge--warn">Нет связи</span>
                  </button>

                  <div v-if="!filteredCatalog(side).length" class="picker-empty">
                    Ничего не найдено по запросу «{{ query }}»
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Быстрый выбор популярных валют -->
          <div v-if="quickPresets.length" class="quick-presets">
            <button
              v-for="preset in quickPresets"
              :key="preset.entry.key"
              type="button"
              class="preset-chip"
              :class="{ 'is-active': selected[side]?.key === preset.entry.key }"
              :title="preset.entry.label"
              @click="selectItem(side, preset.entry)"
            >
              <img :src="parseItem(preset.entry.raw)" alt="" class="preset-icon" />
              <span>{{ preset.short }}</span>
            </button>
          </div>

          <!-- Количество и кнопки стаков -->
          <div class="amount-block">
            <div class="amount-row">
              <input
                class="amount-input"
                :class="{ invalid: isBelowMin(side) }"
                type="text"
                inputmode="numeric"
                placeholder="0"
                :aria-label="side === 'from' ? 'Количество отдаваемого предмета' : 'Количество получаемого предмета'"
                :value="displayAmount(side)"
                @focus="activateSide(side)"
                @input="onAmountInput(side, $event)"
                @blur="commit(side)"
                @keydown.enter.prevent="commit(side)"
              />
            </div>

            <div class="stack-controls">
              <div class="stack-buttons">
                <button
                  v-for="n in [1, 16, 64]"
                  :key="n"
                  type="button"
                  class="stack-btn"
                  :disabled="n < minFor(side)"
                  :title="n < minFor(side) ? `Минимум ${minFor(side)} шт.` : (n === 64 ? '1 стак (64 шт.)' : `${n} шт.`)"
                  @click="setStack(side, n)"
                >
                  {{ n === 64 ? '64 (стак)' : n }}
                </button>
              </div>

              <div class="stack-buttons">
                <button
                  type="button"
                  class="stack-btn stack-btn--mod"
                  title="Прибавить 1 стак (+64)"
                  @click="addAmount(side, 64)"
                >
                  +64
                </button>
                <button
                  type="button"
                  class="stack-btn stack-btn--mod"
                  title="Умножить на 2"
                  @click="multiplyAmount(side, 2)"
                >
                  ×2
                </button>
              </div>
            </div>
          </div>

          <div class="field-meta">
            <span class="field-hint" :class="{ warn: isBelowMin(side) }">{{ fieldHint(side) }}</span>
            <span v-if="stackHint(side)" class="stack-breakdown">{{ stackHint(side) }}</span>
          </div>
        </div>

        <!-- Кнопка смены сторон -->
        <button
          type="button"
          class="swap-btn"
          title="Поменять местами"
          aria-label="Поменять предметы местами"
          @click="swap"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M16 3l4 4-4 4" />
            <path d="M20 7H4" />
            <path d="M8 21l-4-4 4-4" />
            <path d="M4 17h16" />
          </svg>
        </button>
      </div>

      <!-- Результат расчёта -->
      <div class="calc-result">
        <template v-if="canCalc">
          <div class="result-top-bar">
            <span class="result-caption">Итоговый расчёт обмена</span>
            <button type="button" class="copy-res-btn" :class="{ 'is-copied': copiedRes }" @click="copyResult">
              <svg v-if="!copiedRes" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <rect x="9" y="9" width="13" height="13" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              <svg v-else width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ copiedRes ? 'Скопировано' : 'Копировать результат' }}
            </button>
          </div>

          <div class="result-main">
            <div class="result-side-box">
              <span class="slot-frame">
                <NuxtImg class="item-png item-png--res" :src="parseItem(selected.from.raw)" :alt="selected.from.label" />
              </span>
              <div class="result-side-copy">
                <span class="result-num">{{ fmt(resultFrom) }}</span>
                <span class="result-item">{{ selected.from.label }}</span>
                <span v-if="formatStacks(resultFrom)" class="result-stacks">{{ formatStacks(resultFrom) }}</span>
              </div>
            </div>

            <span class="result-eq" aria-hidden="true">=</span>

            <div class="result-side-box result-side-box--accent">
              <span class="slot-frame slot-frame--accent">
                <NuxtImg class="item-png item-png--res" :src="parseItem(selected.to.raw)" :alt="selected.to.label" />
              </span>
              <div class="result-side-copy">
                <span class="result-num accent">{{ fmt(resultTo) }}</span>
                <span class="result-item">{{ selected.to.label }}</span>
                <span v-if="formatStacks(resultTo)" class="result-stacks">{{ formatStacks(resultTo) }}</span>
              </div>
            </div>
          </div>

          <div class="result-rates">
            <span class="rate-chip">
              1 {{ selected.from.label }} = <strong>{{ fmtRate(rate) }}</strong> {{ selected.to.label }}
            </span>
            <span v-if="rate && rate !== 1" class="rate-chip">
              1 {{ selected.to.label }} = <strong>{{ fmtRate(1 / rate) }}</strong> {{ selected.from.label }}
            </span>
          </div>

          <div v-if="roundNote" class="result-round">{{ roundNote }}</div>

          <div v-if="chain.length > 1" class="chain">
            <span class="chain-title">Цепочка обмена ({{ chain.length - 1 }} {{ chain.length - 1 === 1 ? 'шаг' : (chain.length - 1 < 5 ? 'шага' : 'шагов') }})</span>
            <div class="chain-steps">
              <template v-for="(step, i) in chain" :key="`${step.key}-${i}`">
                <button
                  type="button"
                  class="chain-node"
                  :class="{ 'is-endpoint': i === 0 || i === chain.length - 1 }"
                  :title="i > 0 && i < chain.length - 1 ? `Выбрать «${step.label}» как цель` : step.label"
                  @click="i > 0 && i < chain.length - 1 ? selectItem('to', step) : null"
                >
                  <NuxtImg class="item-png item-png--xs" :src="parseItem(step.raw)" :alt="step.label" />
                  <span>{{ step.label }}</span>
                </button>
                <span
                  v-if="step.edge"
                  class="chain-edge"
                  :class="{ 'is-craft': step.edge.craft }"
                  :title="`${fmt(step.edge.a)} шт. = ${fmt(step.edge.b)} шт.`"
                >
                  <span class="edge-ratio">{{ fmt(step.edge.a) }} : {{ fmt(step.edge.b) }}</span>
                  <span v-if="step.edge.craft" class="edge-craft">крафт</span>
                </span>
              </template>
            </div>
          </div>
        </template>

        <div v-else class="calc-hint">
          <p class="hint-main">{{ hint }}</p>
          <p v-if="selected.from && selected.to && !selected.from.banned && !selected.to.banned" class="hint-sub">
            Некоторые категории (например, плитки Blood Magic или светокамень/саннариум) обмениваются только внутри своей группы.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import Fuse from 'fuse.js'
import { parseItem } from '~/compansable/parse'
import { useExchange } from '~/compansable/useExchange'
import { normalizeText } from '~/compansable/useTradeSearch'

const route = useRoute()
const { catalog, findPath, pending, error, refresh } = useExchange()

/* ---------- Состояние ---------- */
const sides = ['from', 'to']
const selected = reactive({ from: null, to: null })
const source = ref('from')
const amountInput = ref('1')
const openSide = ref(null)
const query = ref('')
const searchInputRef = ref(null)
const copiedRes = ref(false)
let copyTimer = null

/* ---------- Поиск по каталогу ---------- */
const catalogSearchIndex = computed(() => {
  const prepared = catalog.value.map((entry) => ({
    entry,
    searchKey: normalizeText(entry.label),
    searchTab: normalizeText(entry.tab)
  }))
  return new Fuse(prepared, {
    keys: [
      { name: 'searchKey', weight: 0.75 },
      { name: 'searchTab', weight: 0.25 }
    ],
    threshold: 0.34,
    ignoreLocation: true,
    minMatchCharLength: 1
  })
})

const isIncompatible = (side, entry) => {
  if (entry.banned) return false
  const otherSide = side === 'from' ? 'to' : 'from'
  const other = selected[otherSide]
  if (!other || other.banned) return false
  return entry.componentId !== other.componentId
}

const filteredCatalog = (side) => {
  const q = normalizeText(query.value)
  let list
  if (!q) {
    list = catalog.value
  } else {
    const exactMatches = []
    const exactSet = new Set()
    for (const item of catalog.value) {
      if (normalizeText(item.label).includes(q) || normalizeText(item.tab).includes(q)) {
        exactMatches.push(item)
        exactSet.add(item.key)
      }
    }
    const fuzzyMatches = catalogSearchIndex.value
      .search(q)
      .map((r) => r.item.entry)
      .filter((entry) => !exactSet.has(entry.key))
    list = [...exactMatches, ...fuzzyMatches]
  }

  // При выборе второй стороны поднимаем совместимые предметы выше
  const otherSide = side === 'from' ? 'to' : 'from'
  const other = selected[otherSide]
  if (!other || other.banned) return list
  return [...list].sort((a, b) => {
    const aCompat = !a.banned && a.componentId === other.componentId ? 0 : 1
    const bCompat = !b.banned && b.componentId === other.componentId ? 0 : 1
    return aCompat - bCompat
  })
}

/* ---------- Быстрые пресеты валют ---------- */
const QUICK_PRESET_DEFS = [
  { key: 'железный слиток', short: 'Железо' },
  { key: 'алмаз', short: 'Алмаз' },
  { key: 'алмазный блок', short: 'Алм. блок' },
  { key: 'изумруд', short: 'Изумруд' },
  { key: 'слиток иридия', short: 'Иридий' },
  { key: 'иридиевая руда', short: 'Ирид. руда' }
]

const quickPresets = computed(() => {
  const byKey = new Map(catalog.value.map((entry) => [entry.key, entry]))
  return QUICK_PRESET_DEFS
    .map((def) => ({ short: def.short, entry: byKey.get(def.key) }))
    .filter((p) => Boolean(p.entry))
})

/* ---------- Курс и цепочка ---------- */
const path = computed(() =>
  selected.from && selected.to ? findPath(selected.from.key, selected.to.key) : null
)
const rate = computed(() =>
  path.value ? path.value.edges.reduce((r, e) => r * e.rate, 1) : null
)
const chain = computed(() =>
  path.value ? path.value.nodes.map((n, i) => ({ ...n, edge: path.value.edges[i] ?? null })) : []
)

/* ---------- Безопасный калькулятор выражений (64*3, (10+2)*4) ---------- */
const evalExpr = (input) => {
  const s = String(input).replace(/\s+/g, '')
  if (!s) return null
  let i = 0
  const factor = () => {
    if (s[i] === '(') { i++; const v = expr(); if (s[i] !== ')') return null; i++; return v }
    if (s[i] === '-') { i++; const v = factor(); return v == null ? null : -v }
    if (s[i] === '+') { i++; return factor() }
    const start = i
    while (i < s.length && s[i] >= '0' && s[i] <= '9') i++
    if (start === i) return null
    return parseInt(s.slice(start, i), 10)
  }
  const term = () => {
    let v = factor(); if (v == null) return null
    while (s[i] === '*' || s[i] === '/') {
      const op = s[i++]; const r = factor()
      if (r == null || (op === '/' && r === 0)) return null
      v = op === '*' ? v * r : v / r
    }
    return v
  }
  const expr = () => {
    let v = term(); if (v == null) return null
    while (s[i] === '+' || s[i] === '-') {
      const op = s[i++]; const r = term(); if (r == null) return null
      v = op === '+' ? v + r : v - r
    }
    return v
  }
  const v = expr()
  if (i !== s.length || v == null || !Number.isFinite(v)) return null
  return v
}

const typedInt = computed(() => {
  const v = evalExpr(amountInput.value)
  return v == null ? null : Math.round(v)
})

/* ---------- Порог целого: минимум, при котором другая сторона >= 1 ---------- */
const minFor = (side) => {
  if (rate.value == null) return 1
  const m = side === 'from' ? Math.ceil(1 / rate.value - 1e-9) : Math.ceil(rate.value - 1e-9)
  return Math.max(1, m)
}
const isBelowMin = (side) =>
  side === source.value && typedInt.value != null && typedInt.value < minFor(side)

const effectiveSource = computed(() =>
  Math.max(minFor(source.value), typedInt.value ?? minFor(source.value), 1)
)

const valueFor = (side) => {
  if (rate.value == null) return null
  if (side === source.value) return effectiveSource.value
  return source.value === 'from' ? effectiveSource.value * rate.value : effectiveSource.value / rate.value
}

/* ---------- Форматирование ---------- */
const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 4 })
const nfRate = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 6 })
const fmt = (n) => nf.format(n ?? 0)
const fmtRate = (n) => nfRate.format(n ?? 0)
const roundSmart = (n) => Math.round(n + 1e-9)

const formatStacks = (count) => {
  const n = Math.round(count ?? 0)
  if (!Number.isFinite(n) || n < 64) return ''
  const stacks = Math.floor(n / 64)
  const rem = n % 64
  const mod100 = stacks % 100
  const mod10 = stacks % 10
  const stackWord =
    mod100 >= 11 && mod100 <= 14 ? 'стаков' : mod10 === 1 ? 'стак' : mod10 >= 2 && mod10 <= 4 ? 'стака' : 'стаков'
  return rem > 0 ? `${stacks} ${stackWord} + ${rem} шт.` : `${stacks} ${stackWord}`
}

/* ---------- Итог ---------- */
const exactFrom = computed(() => valueFor('from'))
const exactTo = computed(() => valueFor('to'))
const canCalc = computed(() => path.value != null && exactFrom.value != null)
const calcSide = computed(() => (source.value === 'from' ? 'to' : 'from'))

const headline = computed(() => {
  if (!canCalc.value) return null
  const f = exactFrom.value, t = exactTo.value
  const calcExact = calcSide.value === 'to' ? t : f
  if (calcExact > 0 && roundSmart(calcExact) === 0) {
    return calcSide.value === 'to'
      ? { from: Math.max(1, roundSmart(1 / rate.value)), to: 1, rescued: true }
      : { from: 1, to: Math.max(1, roundSmart(rate.value)), rescued: true }
  }
  return { from: roundSmart(f), to: roundSmart(t), rescued: false }
})
const resultFrom = computed(() => headline.value?.from ?? 0)
const resultTo = computed(() => headline.value?.to ?? 0)

const roundNote = computed(() => {
  if (!canCalc.value || !headline.value) return null
  if (headline.value.rescued) {
    return `Показан обмен за 1 шт. «${selected[calcSide.value].label}»`
  }
  const parts = []
  for (const side of sides) {
    const exact = side === 'from' ? exactFrom.value : exactTo.value
    const rounded = roundSmart(exact)
    if (exact != null && fmt(exact) !== fmt(rounded)) {
      parts.push(`${fmt(exact)} → ${fmt(rounded)}`)
    }
  }
  return parts.length ? `Точный расчёт с округлением: ${parts.join(' · ')}` : null
})

const hint = computed(() => {
  if (!selected.from || !selected.to) return 'Выберите оба предмета, чтобы посчитать обмен'
  const banned = [selected.from, selected.to].find((s) => s.banned)
  if (banned) return `Конвертация «${banned.label}» запрещена правилами сервера`
  return 'Между этими предметами нет цепочки обмена'
})

/* ---------- Ввод ---------- */
const displayAmount = (side) => {
  if (side === source.value) return amountInput.value
  const v = valueFor(side)
  return v == null ? '' : String(roundSmart(v))
}

const fieldHint = (side) => {
  if (side !== source.value) return 'Рассчитывается автоматически'
  if (isBelowMin(side)) return `Минимум ${minFor(side)} шт. — меньше нельзя`
  if (/[+\-*/()]/.test(amountInput.value) && typedInt.value != null) return `= ${fmt(typedInt.value)} шт.`
  return `Минимум ${minFor(side)} шт.`
}

const stackHint = (side) => {
  const val = side === source.value ? (typedInt.value ?? effectiveSource.value) : roundSmart(valueFor(side) ?? 0)
  return formatStacks(val)
}

const activateSide = (side) => {
  if (source.value === side) return
  const cur = roundSmart(valueFor(side) ?? 1)
  source.value = side
  amountInput.value = String(Math.max(minFor(side), cur, 1))
}

const onAmountInput = (side, e) => {
  source.value = side
  amountInput.value = e.target.value.replace(/[^0-9+\-*/() ]/g, '')
}

const normalizeSource = () => {
  amountInput.value = String(Math.max(minFor(source.value), typedInt.value ?? minFor(source.value), 1))
}

const commit = (side) => {
  source.value = side
  normalizeSource()
}

const setStack = (side, n) => {
  activateSide(side)
  amountInput.value = String(n)
}

const addAmount = (side, delta) => {
  activateSide(side)
  const cur = typedInt.value ?? minFor(side)
  amountInput.value = String(Math.max(minFor(side), cur + delta))
}

const multiplyAmount = (side, factor) => {
  activateSide(side)
  const cur = Math.max(minFor(side), typedInt.value ?? 1)
  amountInput.value = String(Math.max(minFor(side), cur * factor))
}

const swap = () => {
  const tmp = selected.from
  selected.from = selected.to
  selected.to = tmp
  openSide.value = null
  normalizeSource()
}

/* ---------- Выпадающий список ---------- */
const togglePicker = async (side) => {
  openSide.value = openSide.value === side ? null : side
  query.value = ''
  if (openSide.value) {
    await nextTick()
    const el = Array.isArray(searchInputRef.value) ? searchInputRef.value[0] : searchInputRef.value
    el?.focus()
  }
}

const closePicker = () => {
  openSide.value = null
}

const selectItem = (side, entry) => {
  selected[side] = entry
  openSide.value = null
  query.value = ''
  normalizeSource()
}

const pickFirst = (side) => {
  const f = filteredCatalog(side)[0]
  if (f) selectItem(side, f)
}

const copyResult = async () => {
  if (!canCalc.value) return
  const text = `${fmt(resultFrom.value)} ${selected.from.label} = ${fmt(resultTo.value)} ${selected.to.label}`
  try {
    await navigator.clipboard?.writeText(text)
    copiedRes.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copiedRes.value = false }, 1600)
  } catch {
    copiedRes.value = false
  }
}

const onDocKey = (e) => {
  if (e.key === 'Escape' && openSide.value) closePicker()
}

const onDocPointer = (e) => {
  if (openSide.value && !e.target?.closest?.('.picker')) {
    closePicker()
  }
}

onMounted(() => {
  document.addEventListener('keydown', onDocKey)
  document.addEventListener('pointerdown', onDocPointer)
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onDocKey)
  document.removeEventListener('pointerdown', onDocPointer)
  clearTimeout(copyTimer)
})

/* ---------- Инициализация из каталога и query-параметров ---------- */
const applyQuerySelection = (list) => {
  if (!list.length) return
  const qFrom = route.query.from ? normalizeText(String(route.query.from)) : ''
  const qTo = route.query.to ? normalizeText(String(route.query.to)) : ''

  if (qFrom) {
    const matchFrom = list.find((i) => i.key === qFrom) || list.find((i) => i.key.includes(qFrom))
    if (matchFrom) selected.from = matchFrom
  }
  if (qTo) {
    const matchTo = list.find((i) => i.key === qTo) || list.find((i) => i.key.includes(qTo))
    if (matchTo) selected.to = matchTo
  }

  const keys = new Set(list.map((i) => i.key))
  for (const s of sides) {
    if (selected[s] && !keys.has(selected[s].key)) selected[s] = null
  }
  if (!selected.from) selected.from = list.find((i) => i.key === 'алмаз') ?? list[0] ?? null
  if (!selected.to) {
    selected.to =
      list.find((i) => i.key === 'железный слиток') ??
      list.find((i) => i.key !== selected.from?.key) ??
      null
  }
  normalizeSource()
}

watch([catalog, () => route.query.from, () => route.query.to], ([list]) => {
  applyQuerySelection(list)
}, { immediate: true })

useHead({
  title: 'Калькулятор обмена — Цены варпов DarkGalaxy'
})

definePageMeta({ keepalive: true, pageKey: 'converter' })
</script>

<style scoped>
.calc-page {
  max-width: 1180px;
  margin: 0 auto;
  color: #e8eef7;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.calc-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.calc-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(167, 139, 250, 0.12);
  border: 1px solid rgba(167, 139, 250, 0.28);
  color: #c4b5fd;
  font-size: 0.78rem;
  font-weight: 700;
}

.calc-title {
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 800;
  margin: 0;
  color: #f8fafc;
  letter-spacing: -0.01em;
}

.calc-subtitle {
  color: #94a3b8;
  font-size: 0.92rem;
  margin: 0;
  max-width: 60ch;
  line-height: 1.5;
}

.calc-subtitle code {
  font-family: var(--font-mono);
  font-size: 0.85em;
  color: #e2e8f0;
  background: rgba(255, 255, 255, 0.07);
  padding: 2px 6px;
  border-radius: 6px;
}

.calc {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.calc-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 18px;
  align-items: stretch;
}

.calc-panel {
  background: rgba(13, 18, 30, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
  box-shadow: 0 12px 32px -18px rgba(0, 0, 0, 0.7);
}

.calc-panel--from {
  grid-column: 1;
  grid-row: 1;
  border-top: 3px solid #38bdf8;
}

.calc-panel--to {
  grid-column: 3;
  grid-row: 1;
  border-top: 3px solid #10b981;
}

.panel-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.calc-label {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #7dd3fc;
}

.calc-panel--to .calc-label {
  color: #34d399;
}

.panel-mod {
  font-size: 0.75rem;
  font-weight: 600;
  color: #94a3b8;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.07);
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 180px;
}

/* Селектор предмета */
.picker {
  position: relative;
}

.picker-selected {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  color: #f1f5f9;
  cursor: pointer;
  text-align: left;
  transition: background 0.18s ease, border-color 0.18s ease;
}

.picker-selected:hover {
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(167, 139, 250, 0.6);
}

.slot-frame {
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(6, 9, 17, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.slot-frame--sm {
  width: 34px;
  height: 34px;
  border-radius: 8px;
}

.slot-frame--accent {
  border-color: rgba(167, 139, 250, 0.45);
}

.picker-selected-copy {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.picker-name {
  font-size: 0.98rem;
  font-weight: 700;
  color: #f8fafc;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.picker-iron {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #94a3b8;
}

.picker-placeholder {
  flex: 1;
  color: #94a3b8;
  font-weight: 500;
  font-size: 0.95rem;
}

.picker-caret {
  flex-shrink: 0;
  color: #94a3b8;
  transition: transform 0.2s ease;
}

.picker-caret.open {
  transform: rotate(180deg);
}

/* Выпадающий список */
.picker-overlay {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  z-index: 70;
}

.picker-dropdown {
  background: #0d1322;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.75);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.picker-drop-head {
  display: none;
}

.picker-search-wrap {
  position: relative;
  margin: 10px;
}

.picker-search {
  width: 100%;
  padding: 10px 36px 10px 12px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #f8fafc;
  font-size: 0.92rem;
  outline: none;
}

.picker-search:focus {
  border-color: #a78bfa;
}

.picker-search::placeholder {
  color: #64748b;
}

.picker-query-clear {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: none;
  background: rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.picker-list {
  max-height: 310px;
  overflow-y: auto;
  padding: 0 6px 8px;
  scrollbar-width: thin;
  scrollbar-color: rgba(167, 139, 250, 0.35) transparent;
}

.picker-list::-webkit-scrollbar {
  width: 5px;
}

.picker-list::-webkit-scrollbar-thumb {
  background: rgba(167, 139, 250, 0.35);
  border-radius: 999px;
}

.picker-option {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  background: transparent;
  border: none;
  border-radius: 9px;
  color: #e2e8f0;
  font-size: 0.9rem;
  cursor: pointer;
  text-align: left;
  transition: background 0.14s ease;
}

.picker-option:hover {
  background: rgba(255, 255, 255, 0.06);
}

.picker-option.active {
  background: rgba(139, 92, 246, 0.15);
  box-shadow: inset 3px 0 0 #a78bfa;
}

.picker-option.is-incompatible,
.picker-option.is-banned {
  opacity: 0.68;
}

.picker-option-name {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.option-title-row {
  font-weight: 600;
  color: #f1f5f9;
  line-height: 1.25;
}

.picker-option-mod {
  color: #94a3b8;
  font-size: 0.74rem;
}

.option-badge {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
  white-space: nowrap;
  flex-shrink: 0;
}

.option-badge--ban {
  color: #fecaca;
  background: rgba(239, 68, 68, 0.16);
  border: 1px solid rgba(248, 113, 113, 0.35);
}

.option-badge--warn {
  color: #fde68a;
  background: rgba(245, 158, 11, 0.14);
  border: 1px solid rgba(245, 158, 11, 0.3);
}

.picker-empty {
  padding: 20px 14px;
  text-align: center;
  color: #94a3b8;
  font-size: 0.88rem;
}

/* Быстрые чипы валют */
.quick-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.preset-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 9px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.preset-chip:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.preset-chip.is-active {
  background: rgba(167, 139, 250, 0.16);
  border-color: rgba(167, 139, 250, 0.45);
  color: #ffffff;
}

.preset-icon {
  width: 15px;
  height: 15px;
  object-fit: contain;
  image-rendering: pixelated;
}

/* Поле количества */
.amount-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.amount-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #f8fafc;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.4rem;
  font-weight: 700;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease;
}

.amount-input:focus {
  border-color: #a78bfa;
  background: rgba(255, 255, 255, 0.06);
}

.amount-input.invalid {
  border-color: #ef4444;
}

.stack-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.stack-buttons {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
}

.stack-btn {
  padding: 6px 10px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #cbd5e1;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
}

.stack-btn:hover:not(:disabled) {
  color: #ffffff;
  border-color: rgba(167, 139, 250, 0.55);
  background: rgba(167, 139, 250, 0.12);
}

.stack-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.stack-btn--mod {
  color: #c4b5fd;
}

.field-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
  min-height: 1.1em;
}

.field-hint {
  font-size: 0.78rem;
  color: #94a3b8;
}

.field-hint.warn {
  color: #fbbf24;
  font-weight: 600;
}

.stack-breakdown {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: #94a3b8;
}

/* Кнопка swap */
.swap-btn {
  grid-column: 2;
  grid-row: 1;
  align-self: center;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: rgba(13, 18, 30, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #cbd5e1;
  cursor: pointer;
  transition: transform 0.22s ease, border-color 0.2s ease, color 0.2s ease, background 0.2s ease;
}

.swap-btn:hover {
  color: #ffffff;
  border-color: #a78bfa;
  background: rgba(167, 139, 250, 0.16);
  transform: rotate(180deg);
}

/* Результат */
.calc-result {
  background: rgba(13, 18, 30, 0.94);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-top: 3px solid #8b5cf6;
  border-radius: 16px;
  padding: 22px 24px;
  box-shadow: 0 12px 32px -18px rgba(0, 0, 0, 0.7);
}

.result-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 18px;
  flex-wrap: wrap;
}

.result-caption {
  font-size: 0.78rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: #94a3b8;
}

.copy-res-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: #cbd5e1;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.copy-res-btn:hover {
  background: rgba(255, 255, 255, 0.09);
  color: #ffffff;
}

.copy-res-btn.is-copied {
  color: #34d399;
  border-color: rgba(52, 211, 153, 0.45);
  background: rgba(16, 185, 129, 0.12);
}

.result-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px;
}

.result-side-box {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
}

.result-side-box--accent {
  background: rgba(139, 92, 246, 0.09);
  border-color: rgba(167, 139, 250, 0.28);
}

.result-side-copy {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.result-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: clamp(1.3rem, 2.8vw, 1.85rem);
  font-weight: 800;
  line-height: 1.1;
  color: #f8fafc;
}

.result-num.accent {
  color: #c4b5fd;
}

.result-item {
  font-size: 0.92rem;
  font-weight: 600;
  color: #cbd5e1;
}

.result-stacks {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #94a3b8;
  margin-top: 2px;
}

.result-eq {
  font-size: 1.5rem;
  color: #64748b;
  font-weight: 400;
}

.result-rates {
  margin-top: 16px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.rate-chip {
  font-size: 0.84rem;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 5px 12px;
  border-radius: 999px;
}

.rate-chip strong {
  font-family: var(--font-mono);
  color: #f8fafc;
}

.result-round {
  margin-top: 10px;
  text-align: center;
  color: #94a3b8;
  font-size: 0.82rem;
}

/* Цепочка обмена */
.chain {
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px dashed rgba(255, 255, 255, 0.1);
  text-align: center;
}

.chain-title {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: #94a3b8;
  margin-bottom: 12px;
}

.chain-steps {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.chain-node {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 9px;
  color: #e2e8f0;
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, border-color 0.15s ease;
}

.chain-node.is-endpoint {
  cursor: default;
  border-color: rgba(167, 139, 250, 0.3);
}

.chain-node:not(.is-endpoint):hover {
  background: rgba(167, 139, 250, 0.14);
  border-color: rgba(167, 139, 250, 0.45);
}

.chain-edge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 8px;
  color: #c4b5fd;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  white-space: nowrap;
}

.edge-craft {
  font-family: var(--font-sans);
  font-size: 0.68rem;
  color: #67e8f9;
  background: rgba(34, 211, 238, 0.12);
  border: 1px solid rgba(34, 211, 238, 0.25);
  padding: 1px 6px;
  border-radius: 999px;
}

.calc-hint {
  text-align: center;
  padding: 14px 10px;
}

.hint-main {
  margin: 0;
  color: #f1f5f9;
  font-size: 1rem;
  font-weight: 600;
}

.hint-sub {
  margin: 8px auto 0;
  max-width: 56ch;
  color: #94a3b8;
  font-size: 0.86rem;
}

.item-png {
  width: 30px;
  height: 30px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  object-fit: contain;
  flex-shrink: 0;
}

.item-png--sm {
  width: 22px;
  height: 22px;
}

.item-png--res {
  width: 30px;
  height: 30px;
}

.item-png--xs {
  width: 18px;
  height: 18px;
}

/* Пустое состояние и скелетон */
.empty-state {
  text-align: center;
  padding: 48px 20px;
  background: rgba(11, 16, 27, 0.8);
  border-radius: 16px;
  border: 1px dashed rgba(255, 255, 255, 0.15);
  color: #94a3b8;
}

.empty-title {
  margin: 0 0 14px;
  color: #f1f5f9;
  font-weight: 700;
}

.retry-btn {
  padding: 9px 16px;
  border-radius: 10px;
  background: rgba(167, 139, 250, 0.16);
  border: 1px solid rgba(167, 139, 250, 0.4);
  color: #e9d5ff;
  font-weight: 600;
  cursor: pointer;
}

.skeleton-grid {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 18px;
  align-items: center;
  margin-bottom: 20px;
}

.skeleton-panel {
  height: 220px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
}

.skeleton-swap {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
}

.skeleton-result {
  height: 160px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
}

@media (max-width: 820px) {
  .calc-grid,
  .skeleton-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .calc-panel--from {
    grid-column: 1;
    grid-row: 1;
  }

  .swap-btn {
    grid-column: 1;
    grid-row: 2;
    justify-self: center;
    transform: rotate(90deg);
  }

  .swap-btn:hover {
    transform: rotate(270deg);
  }

  .calc-panel--to {
    grid-column: 1;
    grid-row: 3;
  }
}

@media (max-width: 640px) {
  .calc-panel {
    padding: 16px;
  }

  .calc-result {
    padding: 18px 14px;
  }

  .amount-input {
    font-size: 1.2rem;
  }

  /* На мобильном открываем как модальное окно с затемнением */
  .picker-overlay {
    position: fixed;
    inset: 0;
    background: rgba(3, 5, 10, 0.78);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 120;
  }

  .picker-dropdown {
    width: 100%;
    max-width: 440px;
    max-height: 82vh;
  }

  .picker-drop-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px 6px;
    font-size: 0.92rem;
    font-weight: 700;
    color: #f8fafc;
  }

  .picker-close {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
    background: rgba(255, 255, 255, 0.05);
    color: #cbd5e1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }

  .picker-list {
    max-height: 58vh;
  }

  .result-side-box {
    width: 100%;
  }
}
</style>
