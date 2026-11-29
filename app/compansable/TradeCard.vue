<template>
  <article
    class="trade-card"
    :class="{
      'is-compact': compact,
      'is-banned': priceInfo.banned
    }"
  >
    <!-- Левая сторона: Товар -->
    <div class="trade-side trade-side--left">
      <span class="slot-box" :class="{ 'slot-box--sm': compact }">
        <NuxtImg
          class="item-png"
          :src="parseItem(item.name)"
          :alt="nameInfo.name"
          loading="lazy"
        />
      </span>

      <div class="item-info">
        <div class="item-headline">
          <span class="item-title">{{ nameInfo.name }}</span>
          <span v-if="nameInfo.qty" class="qty-badge">{{ nameInfo.qty }}</span>
        </div>
        <span v-if="nameInfo.note" class="item-note">{{ nameInfo.note }}</span>
      </div>
    </div>

    <!-- Центр: Плетёная стрелка обмена -->
    <div class="trade-center" aria-hidden="true">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        class="trade-arrow-svg"
        width="84"
        height="34"
        viewBox="0 0 100 40"
        overflow="visible"
        fill="none"
        stroke="currentColor"
        stroke-width="1.35"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M7 9H30C39 9 41 31 50 31C52.52 31 54.49 29.28 56.22 26.79" />
        <path d="M63.78 13.21C65.51 10.72 67.48 9 70 9H93" />
        <path d="M7 31H30C32.52 31 34.49 29.28 36.22 26.79" />
        <path d="M43.78 13.21C45.51 10.72 47.48 9 50 9C59 9 61 31 70 31H93" />
        <path d="M85.5 4L93 9L85.5 14" />
        <path d="M85.5 36L93 31L85.5 26" />
        <path
          class="arrow-star"
          d="M50 15.05L51.32 18.42L54.14 20L51.32 21.58L50 24.95L48.68 21.58L45.86 20L48.68 18.42Z"
          transform="rotate(45 50 20)"
        />
      </svg>
    </div>

    <!-- Правая сторона: Цена -->
    <div class="trade-side trade-side--right">
      <div class="price-wrap">
        <ItemImages :item-name="item.price" :compact="compact" />
        <span v-if="priceInfo.banned" class="ban-badge" title="Конвертация этого курса запрещена правилами">
          Конвертация запрещена
        </span>
      </div>

      <!-- Быстрые действия -->
      <div class="card-actions">
        <NuxtLink
          v-if="converterLink"
          :to="converterLink"
          class="card-action-btn"
          title="Посчитать в калькуляторе обмена"
          aria-label="Посчитать в калькуляторе обмена"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M16 3l4 4-4 4" />
            <path d="M20 7H4" />
            <path d="M8 21l-4-4 4-4" />
            <path d="M4 17h16" />
          </svg>
        </NuxtLink>

        <button
          type="button"
          class="card-action-btn"
          :class="{ 'is-copied': copied }"
          :title="copied ? 'Скопировано!' : 'Скопировать курс'"
          :aria-label="copied ? 'Скопировано' : 'Скопировать курс'"
          @click="copyTrade"
        >
          <svg v-if="!copied" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <svg v-else width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { parseItem } from '~/compansable/parse'
import ItemImages from '~/compansable/ItemImages.vue'
import { parseTradeDisplay } from '~/compansable/useTradeSearch'

const props = defineProps({
  item: {
    type: Object,
    required: true
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const nameInfo = computed(() => parseTradeDisplay(props.item?.name))
const priceInfo = computed(() => parseTradeDisplay(props.item?.price))

const converterLink = computed(() => {
  if (priceInfo.value.banned || priceInfo.value.isRate) return null
  if (!nameInfo.value.cleanKey || !priceInfo.value.cleanKey) return null
  return {
    path: '/converter',
    query: {
      from: nameInfo.value.cleanKey,
      to: priceInfo.value.cleanKey
    }
  }
})

const copied = ref(false)
let copyTimer = null

const copyTrade = async () => {
  const text = `${props.item?.name} -> ${props.item?.price}`
  try {
    await navigator.clipboard?.writeText(text)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 1600)
  } catch {
    copied.value = false
  }
}

onBeforeUnmount(() => {
  clearTimeout(copyTimer)
})
</script>

<style scoped>
.trade-card {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 16px;
  background: var(--c-card, #111827);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 14px;
  padding: 14px 18px;
  position: relative;
  overflow: hidden;
  transition: transform 0.18s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}

.trade-card.is-compact {
  padding: 11px 14px;
  gap: 12px;
  border-radius: 12px;
}

.trade-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  bottom: 0;
  width: 3px;
  background: var(--c-accent-safe, var(--c-accent, #22d3ee));
  opacity: 0;
  transition: opacity 0.2s ease;
}

.trade-card:hover {
  transform: translateY(-1px);
  border-color: color-mix(in srgb, var(--c-accent, #22d3ee) 32%, rgba(255, 255, 255, 0.12));
  box-shadow: 0 10px 26px -12px rgba(0, 0, 0, 0.7);
}

.trade-card:hover::before {
  opacity: 1;
}

.trade-side {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.trade-side--left {
  justify-content: flex-start;
}

.trade-side--right {
  justify-content: flex-end;
  gap: 10px;
}

.slot-box {
  width: 48px;
  height: 48px;
  border-radius: 11px;
  background: rgba(6, 9, 17, 0.76);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.55);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.slot-box--sm {
  width: 38px;
  height: 38px;
  border-radius: 9px;
}

.item-png {
  width: 32px;
  height: 32px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  object-fit: contain;
}

.slot-box--sm .item-png {
  width: 24px;
  height: 24px;
}

.item-info {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.item-headline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 7px;
}

.item-title {
  font-size: 1.04rem;
  font-weight: 700;
  color: var(--c-text, #f1f5f9);
  line-height: 1.3;
  word-break: break-word;
}

.is-compact .item-title {
  font-size: 0.94rem;
}

.qty-badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 7px;
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 0.78rem;
  font-weight: 700;
  color: #e2e8f0;
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.14);
  white-space: nowrap;
}

.item-note {
  font-size: 0.78rem;
  color: var(--c-sub-safe, #94a3b8);
}

.trade-center {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--c-sub-safe, #94a3b8);
  transition: color 0.2s ease, transform 0.2s ease;
  flex-shrink: 0;
}

.is-compact .trade-arrow-svg {
  width: 66px;
  height: 28px;
}

.trade-card:hover .trade-center {
  color: var(--c-accent-safe, var(--c-accent, #22d3ee));
}

.arrow-star {
  stroke: #d4b04c;
}

.price-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 5px;
  min-width: 0;
}

.ban-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  color: #fecaca;
  background: rgba(239, 68, 68, 0.14);
  border: 1px solid rgba(248, 113, 113, 0.35);
  white-space: nowrap;
}

.card-actions {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
  opacity: 0.6;
  transition: opacity 0.2s ease;
}

.trade-card:hover .card-actions,
.trade-card:focus-within .card-actions {
  opacity: 1;
}

.card-action-btn {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  text-decoration: none;
  padding: 0;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.card-action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: color-mix(in srgb, var(--c-accent, #22d3ee) 45%, transparent);
  color: #ffffff;
}

.card-action-btn.is-copied {
  color: #34d399;
  border-color: rgba(52, 211, 153, 0.5);
  background: rgba(16, 185, 129, 0.14);
}

@media (max-width: 720px) {
  .trade-card {
    grid-template-columns: 1fr;
    gap: 10px;
    padding: 14px;
  }

  .trade-center {
    justify-content: flex-start;
    padding-left: 10px;
  }

  .trade-arrow-svg {
    width: 44px;
    height: 22px;
    transform: rotate(90deg);
  }

  .trade-side--right {
    justify-content: space-between;
    align-items: center;
    padding-top: 8px;
    border-top: 1px dashed rgba(255, 255, 255, 0.08);
  }

  .price-wrap {
    align-items: flex-start;
  }

  .card-actions {
    opacity: 1;
  }
}
</style>
