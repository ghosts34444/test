<template>
  <span class="item-images" :class="{ 'is-compact': compact }">
    <template v-for="(part, index) in parsedParts" :key="index">
      <span v-if="part.isRate" class="rate-text">
        <span class="rate-value">{{ part.name }}</span>
        <span v-if="part.note" class="rate-note">{{ part.note }}</span>
      </span>

      <span v-else class="item-part">
        <NuxtImg
          class="item-png"
          :src="parseItem(part.raw)"
          :alt="part.name"
          loading="lazy"
        />
        <span class="item-meta">
          <span class="item-text">{{ part.name }}</span>
          <span v-if="part.qty" class="qty-text">{{ part.qty }}</span>
          <span v-if="part.note" class="note-tag">{{ part.note }}</span>
        </span>
      </span>

      <span
        v-if="index < parsedParts.length - 1"
        class="separator"
        aria-hidden="true"
      >/</span>
    </template>
  </span>
</template>

<script setup>
import { parseItem } from '~/compansable/parse'
import {
  splitTradeAlternatives,
  enrichTradeParts,
  parseTradeDisplay
} from '~/compansable/useTradeSearch'

const props = defineProps({
  itemName: {
    type: String,
    required: true
  },
  compact: {
    type: Boolean,
    default: false
  }
})

const parsedParts = computed(() => {
  if (!props.itemName) return []

  const cleaned = props.itemName
    .replace(/^>\s*/, '')
    .replace(/\s*\(конвертация\s+запрещена\)\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  const rawParts = enrichTradeParts(splitTradeAlternatives(cleaned))
  return rawParts.map((part) => parseTradeDisplay(part))
})
</script>

<style scoped>
.item-images {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.item-part {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.item-png {
  width: 44px;
  height: 44px;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  object-fit: contain;
  flex-shrink: 0;
}

.is-compact .item-png {
  width: 34px;
  height: 34px;
}

.item-meta {
  display: inline-flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.item-text {
  font-size: 1.05rem;
  font-weight: 600;
  color: var(--c-text, #e5eaf2);
  line-height: 1.3;
  word-break: break-word;
}

.is-compact .item-text {
  font-size: 0.94rem;
}

.qty-text {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 0.88rem;
  font-weight: 700;
  color: color-mix(in srgb, var(--c-accent, #cbd5e1) 70%, #ffffff 30%);
  white-space: nowrap;
}

.is-compact .qty-text {
  font-size: 0.8rem;
}

.note-tag {
  font-size: 0.8rem;
  color: var(--c-sub-safe, #94a3b8);
}

.rate-text {
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
}

.rate-value {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.08rem;
  font-weight: 700;
  color: #f3d078;
}

.rate-note {
  font-size: 0.82rem;
  color: #cbb57b;
}

.separator {
  margin: 0 2px;
  color: #64748b;
  font-weight: 500;
  user-select: none;
}

@media (max-width: 720px) {
  .item-images {
    justify-content: flex-start;
  }

  .item-text {
    font-size: 0.96rem;
  }

  .item-png {
    width: 36px;
    height: 36px;
  }
}
</style>
