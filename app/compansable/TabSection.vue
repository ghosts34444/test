<template>
  <section :id="sectionId" class="tab-section" :style="themeVars">
    <header class="section-banner">
      <div class="banner-media">
        <NuxtImg
          :src="tab.page_image || '/data/undefined_tab_image.png'"
          class="page-bg-img"
          :alt="tab.name || 'Раздел'"
          loading="lazy"
        />
        <div class="banner-scrim" aria-hidden="true"></div>
      </div>

      <div class="banner-overlay">
        <div class="title-group">
          <span class="title-slot">
            <NuxtImg
              :src="tab.slot_image || '/data/undefined_tab.png'"
              class="slot-icon"
              :alt="tab.name || 'slot'"
            />
          </span>
          <div class="title-copy">
            <h2 class="page-title">{{ tab.name || 'Раздел' }}</h2>
            <span class="section-count">{{ formatRussianCount(tab.items?.length || 0) }}</span>
          </div>
        </div>

        <div class="section-controls">
          <NuxtLink
            v-if="tabKey"
            :to="`/${tabKey}`"
            class="open-tab-link"
          >
            Открыть раздел
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </NuxtLink>

          <button
            v-if="collapsible"
            type="button"
            class="collapse-btn"
            :aria-expanded="!isCollapsed"
            @click="isCollapsed = !isCollapsed"
          >
            <svg
              class="collapse-caret"
              :class="{ 'is-collapsed': isCollapsed }"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
            {{ isCollapsed ? 'Показать' : 'Свернуть' }}
          </button>
        </div>
      </div>
    </header>

    <div v-show="!collapsible || !isCollapsed" class="section-body">
      <div
        v-if="tab.items?.length"
        class="trade-list"
        :class="{ 'is-grid': compact }"
      >
        <TradeCard
          v-for="(item, index) in tab.items"
          :key="`${item.name}-${item.price}-${index}`"
          :item="item"
          :compact="compact"
        />
      </div>

      <div v-else class="empty-state">
        <p>Данные не найдены в этом секторе...</p>
      </div>
    </div>
  </section>
</template>

<script setup>
import TradeCard from '~/compansable/TradeCard.vue'
import { formatRussianCount } from '~/compansable/useTradeSearch'

const props = defineProps({
  tab: {
    type: Object,
    required: true
  },
  tabKey: {
    type: String,
    default: ''
  },
  compact: {
    type: Boolean,
    default: false
  },
  collapsible: {
    type: Boolean,
    default: true
  }
})

const isCollapsed = ref(false)

const sectionId = computed(() =>
  props.tabKey ? `mod-${props.tabKey.replace(/\s+/g, '-')}` : undefined
)

const themeVars = computed(() => ({
  '--c-bg': props.tab?.theme?.bg_primary || '#0f1419',
  '--c-card': props.tab?.theme?.bg_card || '#141b2d',
  '--c-accent': props.tab?.theme?.accent || '#22d3ee',
  '--c-glow': props.tab?.theme?.accent_glow || '#22d3ee',
  '--c-text': props.tab?.theme?.text_main || '#f1f5f9',
  '--c-sub': props.tab?.theme?.text_sub || '#94a3b8'
}))
</script>

<style scoped>
.tab-section {
  --c-accent-safe: color-mix(in srgb, var(--c-accent, #22d3ee) 75%, #ffffff 25%);
  --c-sub-safe: color-mix(in srgb, var(--c-sub, #94a3b8) 55%, #cbd5e1 45%);
  color: var(--c-text);
  margin-bottom: 44px;
}

.section-banner {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--c-bg);
  margin-bottom: 16px;
}

.banner-media {
  position: relative;
  height: 118px;
  overflow: hidden;
}

.page-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0.72;
}

.banner-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to right,
    rgba(6, 9, 17, 0.92) 0%,
    rgba(6, 9, 17, 0.65) 55%,
    rgba(6, 9, 17, 0.85) 100%
  );
}

.banner-overlay {
  position: absolute;
  inset: 0;
  padding: 16px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.title-group {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
}

.title-slot {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  background: rgba(6, 9, 17, 0.85);
  border: 1px solid color-mix(in srgb, var(--c-accent) 45%, rgba(255, 255, 255, 0.14));
  box-shadow: 0 0 20px -6px var(--c-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.slot-icon {
  width: 34px;
  height: 34px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.title-copy {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.page-title {
  margin: 0;
  font-size: clamp(1.1rem, 2.2vw, 1.5rem);
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--c-accent-safe);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.section-count {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--c-sub-safe);
}

.section-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.open-tab-link,
.collapse-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 10px;
  background: rgba(6, 9, 17, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
}

.open-tab-link:hover,
.collapse-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: color-mix(in srgb, var(--c-accent) 55%, transparent);
  color: #ffffff;
}

.collapse-caret {
  transition: transform 0.2s ease;
}

.collapse-caret.is-collapsed {
  transform: rotate(-90deg);
}

.trade-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.trade-list.is-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.empty-state {
  text-align: center;
  padding: 36px 20px;
  color: var(--c-sub-safe);
  font-size: 0.92rem;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 14px;
  border: 1px dashed rgba(255, 255, 255, 0.1);
}

@media (max-width: 1120px) {
  .trade-list.is-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .banner-media {
    height: 132px;
  }

  .banner-overlay {
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 10px;
    padding: 14px 16px;
  }

  .title-slot {
    width: 42px;
    height: 42px;
  }

  .slot-icon {
    width: 28px;
    height: 28px;
  }
}
</style>
