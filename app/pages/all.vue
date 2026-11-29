<template>
  <div class="all-page">
    <header class="all-header">
      <div>
        <h1 class="all-title">Все разделы и цены</h1>
        <p class="all-subtitle">Мгновенный поиск по всем модам DarkGalaxy и фильтр по категориям</p>
      </div>
    </header>

    <SearchToolbar
      v-model="globalSearch"
      v-model:compact="compact"
      placeholder="Поиск по всем разделам (предмет, мод, цена)..."
      :result-label="summaryLabel"
    >
      <template #filters>
        <div class="mod-filter-bar" role="group" aria-label="Фильтр по разделам модов">
          <button
            type="button"
            class="mod-chip"
            :class="{ 'is-active': selectedMod === '' }"
            @click="selectedMod = ''"
          >
            Все разделы
            <span class="mod-chip-count">{{ totalMatchedItems }}</span>
          </button>

          <button
            v-for="[key, tab] in modFilterList"
            :key="key"
            type="button"
            class="mod-chip"
            :class="{ 'is-active': selectedMod === key }"
            :style="{ '--chip-accent': tab.theme?.accent || '#22d3ee' }"
            @click="toggleModFilter(key)"
          >
            <img
              :src="tab.slot_image || '/data/undefined_tab.png'"
              alt=""
              class="mod-chip-img"
              loading="lazy"
            />
            <span class="mod-chip-name">{{ tab.name }}</span>
            <span class="mod-chip-count">{{ tab.items?.length || 0 }}</span>
          </button>
        </div>
      </template>
    </SearchToolbar>

    <!-- Загрузка -->
    <div v-if="pending && !Object.keys(tabsInfo || {}).length" class="skeleton-wrap">
      <div v-for="n in 4" :key="n" class="skeleton-block"></div>
    </div>

    <!-- Список разделов -->
    <template v-else>
      <TabSection
        v-for="(tab, key) in displayedTabs"
        :key="key"
        :tab="tab"
        :tab-key="key"
        :compact="compact"
        :collapsible="!globalSearch.trim() && !selectedMod"
      />

      <div v-if="Object.keys(displayedTabs).length === 0" class="empty-global-state">
        <p class="empty-title">По текущему запросу ничего не найдено</p>
        <p class="empty-sub">
          <template v-if="selectedMod && Object.keys(searchFilteredTabs).length > 0">
            В разделе «{{ tabsInfo?.[selectedMod]?.name || selectedMod }}» совпадений нет, но товары найдены в других разделах.
          </template>
          <template v-else>
            Попробуйте другое название предмета или сбросьте выбранный фильтр мода.
          </template>
        </p>
        <div class="empty-actions">
          <button
            v-if="selectedMod && Object.keys(searchFilteredTabs).length > 0"
            type="button"
            class="reset-btn"
            @click="selectedMod = ''"
          >
            Показать во всех разделах ({{ totalMatchedItems }})
          </button>
          <button type="button" class="reset-btn reset-btn--secondary" @click="resetFilters">Сбросить фильтры</button>
        </div>
      </div>
    </template>

    <!-- Кнопка наверх -->
    <Transition name="fade-up">
      <button
        v-if="showTopBtn"
        type="button"
        class="back-to-top"
        aria-label="Прокрутить наверх"
        title="Наверх"
        @click="scrollToTop"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </svg>
        <span>Наверх</span>
      </button>
    </Transition>
  </div>
</template>

<script setup>
import { UseTabs } from '~/compansable/tabs'
import TabSection from '~/compansable/TabSection.vue'
import SearchToolbar from '~/compansable/SearchToolbar.vue'
import { filterTabs, formatRussianCount } from '~/compansable/useTradeSearch'

const { data: tabsInfo, pending } = UseTabs()

const globalSearch = ref('')
const selectedMod = ref('')
const compact = useState('trade-view-compact', () => false)

const searchFilteredTabs = computed(() =>
  filterTabs(tabsInfo.value ?? {}, globalSearch.value)
)

const modFilterList = computed(() =>
  Object.entries(searchFilteredTabs.value)
)

const displayedTabs = computed(() => {
  if (!selectedMod.value) return searchFilteredTabs.value
  const picked = searchFilteredTabs.value[selectedMod.value]
  return picked ? { [selectedMod.value]: picked } : {}
})

const totalMatchedItems = computed(() =>
  Object.values(searchFilteredTabs.value).reduce((sum, tab) => sum + (tab.items?.length || 0), 0)
)

const displayedItemsCount = computed(() =>
  Object.values(displayedTabs.value).reduce((sum, tab) => sum + (tab.items?.length || 0), 0)
)

const summaryLabel = computed(() => {
  const sectionsCount = Object.keys(displayedTabs.value).length
  if (!displayedItemsCount.value) return '0 позиций'
  return `${formatRussianCount(displayedItemsCount.value, ['позиция', 'позиции', 'позиций'])} · ${sectionsCount} разд.`
})

const toggleModFilter = (key) => {
  selectedMod.value = selectedMod.value === key ? '' : key
}

const resetFilters = () => {
  globalSearch.value = ''
  selectedMod.value = ''
}

const showTopBtn = ref(false)
const onScroll = () => {
  showTopBtn.value = window.scrollY > 420
}
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

useHead({
  title: 'Все разделы — Цены варпов DarkGalaxy'
})

definePageMeta({
  keepalive: true,
  pageKey: 'all'
})
</script>

<style scoped>
.all-page {
  max-width: 1180px;
  margin: 0 auto;
}

.all-header {
  margin-bottom: 18px;
}

.all-title {
  margin: 0 0 6px;
  font-size: clamp(1.4rem, 2.8vw, 1.9rem);
  font-weight: 800;
  color: #f8fafc;
}

.all-subtitle {
  margin: 0;
  font-size: 0.92rem;
  color: #94a3b8;
}

.mod-filter-bar {
  display: flex;
  align-items: center;
  gap: 7px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.22) transparent;
}

.mod-filter-bar::-webkit-scrollbar {
  height: 4px;
}

.mod-filter-bar::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.25);
  border-radius: 999px;
}

.mod-chip {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #cbd5e1;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.mod-chip:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.mod-chip.is-active {
  background: color-mix(in srgb, var(--chip-accent, #22d3ee) 20%, rgba(255, 255, 255, 0.06));
  border-color: color-mix(in srgb, var(--chip-accent, #22d3ee) 55%, transparent);
  color: #ffffff;
}

.mod-chip-img {
  width: 16px;
  height: 16px;
  object-fit: contain;
  image-rendering: pixelated;
}

.mod-chip-count {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: #94a3b8;
}

.mod-chip.is-active .mod-chip-count {
  color: #e2e8f0;
}

.empty-global-state {
  text-align: center;
  padding: 56px 20px;
  background: rgba(11, 16, 27, 0.8);
  border: 1px dashed rgba(255, 255, 255, 0.12);
  border-radius: 16px;
}

.empty-title {
  margin: 0 0 8px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #f1f5f9;
}

.empty-sub {
  margin: 0 0 18px;
  color: #94a3b8;
  font-size: 0.9rem;
}

.empty-actions {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.reset-btn {
  padding: 9px 16px;
  border-radius: 10px;
  background: rgba(34, 211, 238, 0.14);
  border: 1px solid rgba(34, 211, 238, 0.35);
  color: #a5f3fc;
  font-size: 0.88rem;
  font-weight: 600;
  cursor: pointer;
}

.reset-btn:hover {
  background: rgba(34, 211, 238, 0.24);
  color: #ffffff;
}

.reset-btn--secondary {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.12);
  color: #e2e8f0;
}

.reset-btn--secondary:hover {
  background: rgba(255, 255, 255, 0.1);
}

.skeleton-wrap {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.skeleton-block {
  height: 140px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
}

.back-to-top {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 45;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 10px 15px;
  border-radius: 999px;
  background: rgba(13, 19, 33, 0.94);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(34, 211, 238, 0.38);
  color: #e2e8f0;
  font-size: 0.84rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.55);
  transition: transform 0.18s ease, background 0.18s ease, color 0.18s ease;
}

.back-to-top:hover {
  transform: translateY(-2px);
  background: rgba(34, 211, 238, 0.18);
  color: #ffffff;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-up-enter-from,
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 600px) {
  .back-to-top {
    right: 14px;
    bottom: 14px;
    padding: 10px 12px;
  }

  .back-to-top span {
    display: none;
  }
}
</style>
