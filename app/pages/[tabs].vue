<template>
  <div class="mod-page">
    <!-- Загрузка -->
    <div v-if="pending && !tabsList.length" class="mod-container">
      <div class="skeleton-banner"></div>
      <div class="skeleton-search"></div>
      <div class="skeleton-list">
        <div v-for="n in 6" :key="n" class="skeleton-card"></div>
      </div>
    </div>

    <!-- Раздел найден -->
    <section v-else-if="tab" class="mod-container" :style="themeVars">
      <nav class="breadcrumbs" aria-label="Навигация">
        <NuxtLink to="/" class="crumb-link">Главная</NuxtLink>
        <span class="crumb-sep" aria-hidden="true">/</span>
        <NuxtLink to="/all" class="crumb-link">Все разделы</NuxtLink>
        <span class="crumb-sep" aria-hidden="true">/</span>
        <span class="crumb-current">{{ tab.name }}</span>
      </nav>

      <header class="mod-hero">
        <div class="mod-hero-media">
          <NuxtImg
            :src="tab.page_image || '/data/undefined_tab_image.png'"
            class="page-bg-img"
            :alt="tab.name || 'Раздел'"
            sizes="sm:100vw md:100vw lg:100vw xl:100vw"
            quality="95"
            preload
          />
          <div class="mod-hero-scrim" aria-hidden="true"></div>
        </div>

        <div class="mod-hero-content">
          <div class="hero-left">
            <span class="hero-slot">
              <NuxtImg
                :src="tab.slot_image || '/data/undefined_tab.png'"
                class="slot-icon"
                alt="slot"
                format="png"
                :modifiers="{ kernel: 'nearest' }"
              />
            </span>
            <div class="hero-titles">
              <h1 class="page-title">{{ tab.name || 'Раздел' }}</h1>
              <div class="hero-meta">
                <span class="meta-chip">{{ formatRussianCount(tab.items?.length || 0) }}</span>
                <span v-if="bannedCount > 0" class="meta-chip meta-chip--warn">
                  {{ bannedCount }} без конвертации
                </span>
              </div>
            </div>
          </div>

          <NuxtLink to="/converter" class="hero-conv-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M16 3l4 4-4 4" />
              <path d="M20 7H4" />
              <path d="M8 21l-4-4 4-4" />
              <path d="M4 17h16" />
            </svg>
            Калькулятор
          </NuxtLink>
        </div>
      </header>

      <SearchToolbar
        v-model="search"
        v-model:compact="compact"
        :placeholder="`Поиск в разделе ${tab.name}...`"
        :result-label="resultLabel"
        :accent="tab.theme?.accent || '#22d3ee'"
      />

      <div
        v-if="filteredItems.length"
        class="trade-list"
        :class="{ 'is-grid': compact }"
      >
        <TradeCard
          v-for="(item, index) in filteredItems"
          :key="`${item.name}-${item.price}-${index}`"
          :item="item"
          :compact="compact"
        />
      </div>

      <div v-else class="empty-state">
        <p class="empty-title">По запросу «{{ search }}» ничего не найдено</p>
        <p class="empty-sub">Попробуйте сократить запрос или поискать по всем разделам сразу.</p>
        <div class="empty-actions">
          <button type="button" class="empty-btn" @click="search = ''">Сбросить поиск</button>
          <NuxtLink to="/all" class="empty-btn empty-btn--secondary">Искать во всех разделах</NuxtLink>
        </div>
      </div>

      <!-- Переход к соседним модам -->
      <nav v-if="prevTab || nextTab" class="mod-pager" aria-label="Соседние разделы">
        <NuxtLink
          v-if="prevTab"
          :to="`/${prevTab[0]}`"
          class="pager-card pager-card--prev"
        >
          <span class="pager-dir">← Предыдущий раздел</span>
          <span class="pager-name">
            <img :src="prevTab[1].slot_image || '/data/undefined_tab.png'" alt="" class="pager-icon" />
            {{ prevTab[1].name }}
          </span>
        </NuxtLink>
        <span v-else></span>

        <NuxtLink
          v-if="nextTab"
          :to="`/${nextTab[0]}`"
          class="pager-card pager-card--next"
        >
          <span class="pager-dir">Следующий раздел →</span>
          <span class="pager-name">
            {{ nextTab[1].name }}
            <img :src="nextTab[1].slot_image || '/data/undefined_tab.png'" alt="" class="pager-icon" />
          </span>
        </NuxtLink>
      </nav>
    </section>

    <!-- Раздел не найден -->
    <section v-else class="mod-container">
      <div class="not-found-card">
        <h1>Раздел не найден</h1>
        <p>Такого раздела модов нет в таблице цен DarkGalaxy.</p>
        <div class="empty-actions">
          <NuxtLink to="/all" class="empty-btn">Открыть все разделы</NuxtLink>
          <NuxtLink to="/" class="empty-btn empty-btn--secondary">На главную</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { UseTabs } from '~/compansable/tabs'
import TradeCard from '~/compansable/TradeCard.vue'
import SearchToolbar from '~/compansable/SearchToolbar.vue'
import { filterItems, formatRussianCount } from '~/compansable/useTradeSearch'

const route = useRoute()
const { data: tabsInfo, pending } = UseTabs()

const tabRouter = computed(() => {
  const raw = String(route.params.tabs || '')
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
})

const tabsList = computed(() => Object.entries(tabsInfo.value || {}))
const tabIndex = computed(() => tabsList.value.findIndex(([key]) => key === tabRouter.value))
const tab = computed(() => tabsInfo.value?.[tabRouter.value])

const prevTab = computed(() => (tabIndex.value > 0 ? tabsList.value[tabIndex.value - 1] : null))
const nextTab = computed(() =>
  tabIndex.value >= 0 && tabIndex.value < tabsList.value.length - 1
    ? tabsList.value[tabIndex.value + 1]
    : null
)

const search = ref('')
const compact = useState('trade-view-compact', () => false)

const filteredItems = computed(() =>
  filterItems(tab.value?.items ?? [], search.value)
)

const bannedCount = computed(() =>
  (tab.value?.items ?? []).filter((item) =>
    /конвертация\s+запрещена/i.test(item.price || '')
  ).length
)

const resultLabel = computed(() => {
  const total = tab.value?.items?.length || 0
  if (!total) return ''
  if (!search.value.trim()) return formatRussianCount(total)
  return `Найдено ${filteredItems.value.length} из ${total}`
})

const themeVars = computed(() => ({
  '--c-bg': tab.value?.theme?.bg_primary || '#0f1419',
  '--c-card': tab.value?.theme?.bg_card || '#141b2d',
  '--c-accent': tab.value?.theme?.accent || '#22d3ee',
  '--c-glow': tab.value?.theme?.accent_glow || '#22d3ee',
  '--c-text': tab.value?.theme?.text_main || '#f1f5f9',
  '--c-sub': tab.value?.theme?.text_sub || '#94a3b8'
}))

useHead(() => ({
  title: tab.value?.name ? `${tab.value.name} — Цены варпов DarkGalaxy` : 'Раздел — Цены варпов DarkGalaxy'
}))

definePageMeta({
  keepalive: true,
  pageKey: (route) => `tabs-${route.params.tabs}`
})
</script>

<style scoped>
.mod-container {
  max-width: 1180px;
  margin: 0 auto;
  --c-accent-safe: color-mix(in srgb, var(--c-accent, #22d3ee) 75%, #ffffff 25%);
  --c-sub-safe: color-mix(in srgb, var(--c-sub, #94a3b8) 55%, #cbd5e1 45%);
}

/* Хлебные крошки */
.breadcrumbs {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 14px;
  font-size: 0.84rem;
}

.crumb-link {
  color: #94a3b8;
  text-decoration: none;
  transition: color 0.15s ease;
}

.crumb-link:hover {
  color: #f8fafc;
}

.crumb-sep {
  color: #475569;
}

.crumb-current {
  color: #e2e8f0;
  font-weight: 600;
}

/* Шапка мода */
.mod-hero {
  position: relative;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: var(--c-bg);
  margin-bottom: 20px;
  box-shadow: 0 20px 50px -24px color-mix(in srgb, var(--c-glow) 45%, transparent);
}

.mod-hero-media {
  position: relative;
  height: 170px;
  overflow: hidden;
}

.page-bg-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  opacity: 0.78;
}

.mod-hero-scrim {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(6, 9, 17, 0.96) 0%,
    rgba(6, 9, 17, 0.6) 55%,
    rgba(6, 9, 17, 0.35) 100%
  );
}

.mod-hero-content {
  position: absolute;
  inset: 0;
  padding: 22px 26px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.hero-left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.hero-slot {
  width: 60px;
  height: 60px;
  border-radius: 14px;
  background: rgba(6, 9, 17, 0.88);
  border: 1px solid color-mix(in srgb, var(--c-accent) 50%, rgba(255, 255, 255, 0.14));
  box-shadow: 0 0 24px -6px var(--c-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.slot-icon {
  width: 40px;
  height: 40px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.hero-titles {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.page-title {
  margin: 0;
  font-size: clamp(1.35rem, 3vw, 2rem);
  font-weight: 800;
  letter-spacing: 0.01em;
  color: var(--c-accent-safe);
  line-height: 1.15;
}

.hero-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.meta-chip {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 600;
  color: #cbd5e1;
  background: rgba(6, 9, 17, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.12);
  padding: 3px 10px;
  border-radius: 999px;
}

.meta-chip--warn {
  color: #fecaca;
  border-color: rgba(248, 113, 113, 0.32);
  background: rgba(239, 68, 68, 0.14);
}

.hero-conv-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 11px;
  background: rgba(6, 9, 17, 0.84);
  border: 1px solid color-mix(in srgb, var(--c-accent) 40%, rgba(255, 255, 255, 0.14));
  color: #f8fafc;
  font-size: 0.86rem;
  font-weight: 600;
  text-decoration: none;
  flex-shrink: 0;
  transition: transform 0.16s ease, background 0.16s ease, border-color 0.16s ease;
}

.hero-conv-btn:hover {
  transform: translateY(-1px);
  background: color-mix(in srgb, var(--c-accent) 18%, rgba(6, 9, 17, 0.9));
  border-color: var(--c-accent-safe);
}

/* Список карточек */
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

/* Пустое состояние и 404 */
.empty-state,
.not-found-card {
  text-align: center;
  padding: 48px 20px;
  background: rgba(11, 16, 27, 0.8);
  border-radius: 16px;
  border: 1px dashed rgba(255, 255, 255, 0.12);
}

.empty-title,
.not-found-card h1 {
  margin: 0 0 8px;
  font-size: 1.15rem;
  font-weight: 700;
  color: #f1f5f9;
}

.empty-sub,
.not-found-card p {
  margin: 0 0 18px;
  color: #94a3b8;
  font-size: 0.92rem;
}

.empty-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.empty-btn {
  padding: 9px 16px;
  border-radius: 10px;
  background: rgba(34, 211, 238, 0.14);
  border: 1px solid rgba(34, 211, 238, 0.35);
  color: #a5f3fc;
  font-size: 0.88rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease;
}

.empty-btn:hover {
  background: rgba(34, 211, 238, 0.24);
  color: #ffffff;
}

.empty-btn--secondary {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
}

.empty-btn--secondary:hover {
  background: rgba(255, 255, 255, 0.1);
}

/* Соседние разделы */
.mod-pager {
  margin-top: 32px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.pager-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 14px 18px;
  border-radius: 14px;
  background: rgba(11, 16, 27, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.07);
  text-decoration: none;
  transition: transform 0.18s ease, border-color 0.18s ease, background 0.18s ease;
}

.pager-card:hover {
  transform: translateY(-2px);
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.18);
}

.pager-card--next {
  align-items: flex-end;
  text-align: right;
}

.pager-dir {
  font-size: 0.76rem;
  font-weight: 600;
  color: #94a3b8;
}

.pager-name {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.96rem;
  font-weight: 700;
  color: #f1f5f9;
}

.pager-icon {
  width: 20px;
  height: 20px;
  object-fit: contain;
  image-rendering: pixelated;
}

/* Скелетон */
.skeleton-banner {
  height: 170px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.04);
  margin-bottom: 20px;
}

.skeleton-search {
  height: 68px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  margin-bottom: 20px;
}

.skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.skeleton-card {
  height: 76px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.035);
}

@media (max-width: 1120px) {
  .trade-list.is-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .mod-hero-media {
    height: 185px;
  }

  .mod-hero-content {
    flex-direction: column;
    align-items: flex-start;
    justify-content: flex-end;
    padding: 16px;
  }

  .hero-slot {
    width: 48px;
    height: 48px;
  }

  .slot-icon {
    width: 32px;
    height: 32px;
  }

  .hero-conv-btn {
    width: 100%;
    justify-content: center;
  }

  .mod-pager {
    grid-template-columns: 1fr;
  }

  .pager-card--next {
    align-items: flex-start;
    text-align: left;
  }
}
</style>
