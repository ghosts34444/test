<template>
  <div class="home-page">
    <div class="main-image" aria-hidden="true"></div>

    <div class="home-container">
      <!-- Hero-блок -->
      <section class="hero-card">
        <div class="hero-copy">
          <div class="hero-badge">
            <span class="hero-dot"></span>
            DarkGalaxy · Справочник экономики
          </div>
          <h1 class="hero-title">Цены варпов и&nbsp;калькулятор обмена</h1>
          <p class="hero-subtitle">
            Единая таблица минимальных цен по всем модам сервера, правила оформления торговых точек
            и автоматический пересчёт курсов между ресурсами.
          </p>

          <div class="hero-actions">
            <NuxtLink to="/converter" class="hero-btn hero-btn--primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M16 3l4 4-4 4" />
                <path d="M20 7H4" />
                <path d="M8 21l-4-4 4-4" />
                <path d="M4 17h16" />
              </svg>
              Открыть конвертер
            </NuxtLink>

            <NuxtLink to="/all" class="hero-btn hero-btn--secondary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              Поиск по всем ценам
            </NuxtLink>
          </div>
        </div>

        <div class="hero-stats">
          <div class="stat-box">
            <span class="stat-value">{{ tabs.length || '—' }}</span>
            <span class="stat-label">разделов модов</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">{{ totalItems || '—' }}</span>
            <span class="stat-label">торговых позиций</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">60+</span>
            <span class="stat-label">аппаратов на варп</span>
          </div>
        </div>
      </section>

      <!-- Быстрый переход по разделам модов -->
      <section class="mods-directory">
        <div class="directory-head">
          <div>
            <h2 class="directory-title">Разделы модов</h2>
            <p class="directory-sub">Выберите мод, чтобы посмотреть цены и курсы обмена</p>
          </div>
          <NuxtLink to="/all" class="directory-all-link">
            Все разделы
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12h14" />
              <path d="M13 6l6 6-6 6" />
            </svg>
          </NuxtLink>
        </div>

        <div v-if="pending && !tabs.length" class="mods-grid">
          <div v-for="n in 8" :key="n" class="mod-card mod-card--skeleton" aria-hidden="true">
            <span class="skeleton-slot"></span>
            <span class="skeleton-lines">
              <span class="skeleton-line"></span>
              <span class="skeleton-line short"></span>
            </span>
          </div>
        </div>

        <div v-else class="mods-grid">
          <NuxtLink
            v-for="[key, tab] in tabs"
            :key="key"
            :to="`/${key}`"
            class="mod-card"
            :style="{ '--mod-accent': tab.theme?.accent || '#22d3ee' }"
          >
            <span class="mod-card-slot">
              <img
                :src="tab.slot_image || '/data/undefined_tab.png'"
                :alt="tab.name"
                class="mod-card-img"
                loading="lazy"
              />
            </span>
            <span class="mod-card-info">
              <span class="mod-card-name">{{ tab.name }}</span>
              <span class="mod-card-count">{{ formatRussianCount(tab.items?.length || 0) }}</span>
            </span>
            <svg class="mod-card-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </NuxtLink>
        </div>
      </section>

      <!-- Карточки заявок -->
      <div class="top-row">
        <section class="info-card approval-card">
          <div class="card-header">
            <span class="card-icon-box card-icon-box--emerald" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            </span>
            <div>
              <h3 class="card-title">Одобрение варпа</h3>
              <span class="card-kicker">Проверка администрацией</span>
            </div>
          </div>

          <p class="card-text">
            Перед открытием варп должен пройти проверку администрации
            на соответствие правилам, презентабельность и наличие 60+ аппаратов.
          </p>
          <p class="card-text card-text--highlight">
            Создайте тикет «Одобрение варпа» в Discord!
          </p>

          <a
            :href="discordTicketUrl"
            class="link-btn link-btn--emerald"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
              />
            </svg>
            Открыть тикет в Discord
          </a>
        </section>

        <section class="info-card feedback-card">
          <div class="card-header">
            <span class="card-icon-box card-icon-box--violet" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M17 1l4 4-4 4" />
                <path d="M3 11V9a4 4 0 0 1 4-4h14" />
                <path d="M7 23l-4-4 4-4" />
                <path d="M21 13v2a4 4 0 0 1-4 4H3" />
              </svg>
            </span>
            <div>
              <h3 class="card-title">Предложить товар</h3>
              <span class="card-kicker">Добавление новых позиций</span>
            </div>
          </div>

          <p class="card-text">
            Хотите добавить новый товар в список разрешённых?
            Обязательно укажите название варпа и регион, где размещён варп.
          </p>
          <p class="card-text card-text--highlight">
            Создайте тикет «Одобрение варпа» или «Обмен» в Discord!
          </p>

          <a
            :href="discordTicketUrl"
            class="link-btn link-btn--violet"
            target="_blank"
            rel="noopener noreferrer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M17 1l4 4-4 4" />
              <path d="M3 11V9a4 4 0 0 1 4-4h14" />
              <path d="M7 23l-4-4 4-4" />
              <path d="M21 13v2a4 4 0 0 1-4 4H3" />
            </svg>
            Перейти в Discord
          </a>
        </section>
      </div>

      <!-- Правила и запреты -->
      <div class="bottom-row">
        <section class="rule-section">
          <div class="section-head">
            <span class="section-icon section-icon--blue" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </span>
            <h2 class="section-title rule-title">Правила</h2>
            <span class="section-pill">{{ rules.length }} пунктов</span>
          </div>

          <ol class="rule-list">
            <li v-for="(rule, index) in rules" :key="index">
              {{ rule }}
            </li>
          </ol>
        </section>

        <section class="bans-section">
          <div class="section-head">
            <span class="section-icon section-icon--red" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </span>
            <h2 class="section-title bans-title">Запрет на продажу</h2>
            <span class="section-pill section-pill--red">{{ bannedItems.length }} позиций</span>
          </div>

          <ol class="bans-list">
            <li v-for="(banned, index) in bannedItems" :key="index">
              {{ banned }}
            </li>
          </ol>

          <div class="bans-note">
            А также любые ресурсы, продающиеся только за монеты или запрещённые к продаже правилами сервера.
          </div>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup>
import { UseTabs } from '~/compansable/tabs'
import { formatRussianCount } from '~/compansable/useTradeSearch'

const discordTicketUrl =
  'https://discord.com/channels/1285150074636206110/1285150074686410809/1539585574237904947'

const { data: tabsInfo, pending } = UseTabs()

const tabs = computed(() => Object.entries(tabsInfo.value || {}))
const totalItems = computed(() =>
  tabs.value.reduce((sum, [, tab]) => sum + (tab.items?.length || 0), 0)
)

const rules = [
  'Варп должен быть одобрен администрацией DarkGalaxy.',
  'На варпе должно быть не менее 60 торговых аппаратов.',
  'Варп должен выглядеть презентабельно.',
  'Цены на варпе должны быть сделаны по таблице, либо согласованы с администрацией сервера.',
  'На варпе запрещено находиться со включённым магнитом. Варп должен быть безопасным для игроков.',
  'Также на варпах разрешены только плиты для зарядки EU-энергией.'
]

const bannedItems = [
  'Голова Флюгеля',
  'Голова Гайи',
  'Души мобов',
  'Топ гены Forestry',
  'Пчелы Forestry',
  'Все фрукты для супа',
  'Вселенское рагу',
  'Любые панели',
  'Сингулярности (жидкостные тоже)'
]
</script>

<style scoped>
.home-page {
  position: relative;
}

.main-image {
  position: fixed;
  inset: 0;
  background: url('/data/background_glow.CMg_rSSe.webp') no-repeat center center;
  background-size: cover;
  pointer-events: none;
  z-index: 0;
  opacity: 0.38;
  mask-image: radial-gradient(circle at 60% 25%, black 20%, transparent 80%);
  -webkit-mask-image: radial-gradient(circle at 60% 25%, black 20%, transparent 80%);
}

.home-container {
  position: relative;
  z-index: 1;
  max-width: 1180px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* Hero */
.hero-card {
  background: linear-gradient(135deg, rgba(13, 19, 33, 0.92), rgba(9, 13, 24, 0.88));
  border: 1px solid rgba(255, 255, 255, 0.09);
  border-radius: 20px;
  padding: 32px;
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(240px, 0.9fr);
  gap: 28px;
  align-items: center;
  box-shadow: 0 20px 50px -20px rgba(0, 0, 0, 0.7);
  position: relative;
  overflow: hidden;
}

.hero-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(500px circle at 10% 0%, rgba(34, 211, 238, 0.09), transparent 60%),
    radial-gradient(420px circle at 95% 100%, rgba(167, 139, 250, 0.1), transparent 60%);
  pointer-events: none;
}

.hero-copy {
  position: relative;
  z-index: 1;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgba(34, 211, 238, 0.1);
  border: 1px solid rgba(34, 211, 238, 0.25);
  color: #67e8f9;
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  margin-bottom: 14px;
}

.hero-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #22d3ee;
  box-shadow: 0 0 8px #22d3ee;
}

.hero-title {
  margin: 0 0 12px;
  font-size: clamp(1.55rem, 3vw, 2.25rem);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.02em;
  color: #f8fafc;
}

.hero-subtitle {
  margin: 0 0 22px;
  color: #94a3b8;
  font-size: 0.98rem;
  line-height: 1.6;
  max-width: 58ch;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 11px 18px;
  border-radius: 11px;
  font-size: 0.92rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform 0.18s ease, box-shadow 0.2s ease, background 0.2s ease, border-color 0.2s ease;
}

.hero-btn--primary {
  background: linear-gradient(135deg, #22d3ee, #8b5cf6);
  color: #060911;
  box-shadow: 0 8px 24px -6px rgba(34, 211, 238, 0.45);
}

.hero-btn--primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 28px -6px rgba(139, 92, 246, 0.55);
}

.hero-btn--secondary {
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.hero-btn--secondary:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.26);
  color: #ffffff;
  transform: translateY(-2px);
}

.hero-stats {
  position: relative;
  z-index: 1;
  display: grid;
  gap: 10px;
}

.stat-box {
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.stat-value {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 1.35rem;
  font-weight: 700;
  color: #f8fafc;
}

.stat-label {
  font-size: 0.84rem;
  color: #94a3b8;
  text-align: right;
}

/* Каталог модов */
.mods-directory {
  background: rgba(11, 16, 27, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.07);
  border-radius: 18px;
  padding: 24px;
}

.directory-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.directory-title {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #f1f5f9;
}

.directory-sub {
  margin: 4px 0 0;
  font-size: 0.86rem;
  color: #94a3b8;
}

.directory-all-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.86rem;
  font-weight: 600;
  color: #67e8f9;
  text-decoration: none;
  white-space: nowrap;
  padding: 6px 10px;
  border-radius: 8px;
  transition: background 0.18s ease, color 0.18s ease;
}

.directory-all-link:hover {
  background: rgba(34, 211, 238, 0.1);
  color: #a5f3fc;
}

.mods-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(228px, 1fr));
  gap: 10px;
}

.mod-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 13px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.07);
  text-decoration: none;
  color: #e2e8f0;
  transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
}

.mod-card:hover {
  transform: translateY(-2px);
  background: color-mix(in srgb, var(--mod-accent, #22d3ee) 10%, rgba(255, 255, 255, 0.03));
  border-color: color-mix(in srgb, var(--mod-accent, #22d3ee) 45%, transparent);
  box-shadow: 0 8px 20px -10px rgba(0, 0, 0, 0.7);
}

.mod-card-slot {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: rgba(6, 9, 17, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.09);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.mod-card-img {
  width: 24px;
  height: 24px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.mod-card-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.mod-card-name {
  font-size: 0.9rem;
  font-weight: 700;
  color: #f1f5f9;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.mod-card-count {
  font-size: 0.76rem;
  color: #94a3b8;
  font-variant-numeric: tabular-nums;
}

.mod-card-arrow {
  color: #64748b;
  flex-shrink: 0;
  transition: transform 0.18s ease, color 0.18s ease;
}

.mod-card:hover .mod-card-arrow {
  color: color-mix(in srgb, var(--mod-accent, #22d3ee) 75%, #ffffff);
  transform: translateX(2px);
}

/* Скелетон */
.mod-card--skeleton {
  pointer-events: none;
}

.skeleton-slot {
  width: 38px;
  height: 38px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.06);
  flex-shrink: 0;
}

.skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.skeleton-line {
  height: 11px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.07);
}

.skeleton-line.short {
  width: 55%;
  height: 9px;
}

/* Карточки заявок */
.top-row,
.bottom-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}

.info-card {
  background: rgba(13, 18, 30, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: 0 10px 30px -15px rgba(0, 0, 0, 0.6);
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.info-card:hover {
  transform: translateY(-2px);
}

.approval-card {
  border-top: 3px solid #10b981;
}

.feedback-card {
  border-top: 3px solid #8b5cf6;
}

.card-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.card-icon-box {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.card-icon-box--emerald {
  background: rgba(16, 185, 129, 0.14);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #34d399;
}

.card-icon-box--violet {
  background: rgba(139, 92, 246, 0.14);
  border: 1px solid rgba(139, 92, 246, 0.3);
  color: #a78bfa;
}

.card-title {
  font-size: 1rem;
  font-weight: 700;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.approval-card .card-title {
  color: #34d399;
}

.feedback-card .card-title {
  color: #c4b5fd;
}

.card-kicker {
  display: block;
  font-size: 0.78rem;
  color: #94a3b8;
  margin-top: 2px;
}

.card-text {
  font-size: 0.92rem;
  line-height: 1.6;
  color: #cbd5e1;
  margin: 0;
}

.card-text--highlight {
  color: #f1f5f9;
  font-weight: 600;
}

.link-btn {
  margin-top: auto;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  text-decoration: none;
  padding: 10px 16px;
  background: rgba(255, 255, 255, 0.05);
  color: #e2e8f0;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  font-size: 0.88rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.link-btn--emerald:hover {
  background: rgba(16, 185, 129, 0.14);
  border-color: #34d399;
  color: #ffffff;
  transform: translateY(-1px);
}

.link-btn--violet:hover {
  background: rgba(139, 92, 246, 0.16);
  border-color: #a78bfa;
  color: #ffffff;
  transform: translateY(-1px);
}

/* Правила и запреты */
.rule-section,
.bans-section {
  background: rgba(13, 18, 30, 0.9);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 16px;
  padding: 26px;
  box-shadow: 0 10px 30px -15px rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
}

.section-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 18px;
}

.section-icon {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.section-icon--blue {
  background: rgba(56, 189, 248, 0.12);
  border: 1px solid rgba(56, 189, 248, 0.28);
  color: #7dd3fc;
}

.section-icon--red {
  background: rgba(248, 113, 113, 0.12);
  border: 1px solid rgba(248, 113, 113, 0.28);
  color: #fca5a5;
}

.section-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  flex: 1;
}

.rule-title {
  color: #93c5fd;
}

.bans-title {
  color: #fca5a5;
}

.section-pill {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 600;
  color: #93c5fd;
  background: rgba(59, 130, 246, 0.12);
  border: 1px solid rgba(59, 130, 246, 0.25);
  padding: 4px 10px;
  border-radius: 999px;
}

.section-pill--red {
  color: #fca5a5;
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.25);
}

.rule-list,
.bans-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.rule-list {
  counter-reset: rule-counter;
}

.bans-list {
  counter-reset: ban-counter;
}

.rule-list li,
.bans-list li {
  padding: 13px 16px 13px 54px;
  border-radius: 10px;
  position: relative;
  font-size: 0.93rem;
  line-height: 1.55;
  color: #dbe4f0;
  transition: transform 0.18s ease, background 0.18s ease, border-color 0.18s ease;
}

.rule-list li {
  counter-increment: rule-counter;
  background: rgba(255, 255, 255, 0.03);
  border-left: 3px solid #3b82f6;
}

.rule-list li::before {
  content: counter(rule-counter);
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  background: rgba(59, 130, 246, 0.18);
  color: #93c5fd;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 0.8rem;
}

.rule-list li:hover {
  background: rgba(255, 255, 255, 0.055);
  transform: translateX(3px);
}

.bans-list li {
  counter-increment: ban-counter;
  background: rgba(239, 68, 68, 0.06);
  border-left: 3px solid #ef4444;
}

.bans-list li::before {
  content: counter(ban-counter);
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  background: rgba(239, 68, 68, 0.18);
  color: #fca5a5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 0.8rem;
}

.bans-list li:hover {
  background: rgba(239, 68, 68, 0.1);
  transform: translateX(3px);
}

.bans-note {
  margin-top: 16px;
  padding: 13px 16px;
  background: rgba(239, 68, 68, 0.08);
  border: 1px solid rgba(248, 113, 113, 0.25);
  border-radius: 10px;
  text-align: center;
  font-size: 0.86rem;
  color: #fecaca;
  line-height: 1.55;
}

@media (max-width: 1024px) {
  .hero-card {
    grid-template-columns: 1fr;
    padding: 24px;
  }

  .hero-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  .stat-box {
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
  }

  .stat-label {
    text-align: left;
  }
}

@media (max-width: 860px) {
  .top-row,
  .bottom-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .home-container {
    gap: 18px;
  }

  .hero-card,
  .mods-directory,
  .info-card,
  .rule-section,
  .bans-section {
    padding: 18px 16px;
    border-radius: 14px;
  }

  .hero-stats {
    grid-template-columns: 1fr;
  }

  .stat-box {
    flex-direction: row;
    align-items: center;
  }

  .hero-actions {
    flex-direction: column;
  }

  .hero-btn,
  .link-btn {
    width: 100%;
    justify-content: center;
  }

  .mods-grid {
    grid-template-columns: 1fr;
  }

  .rule-list li,
  .bans-list li {
    padding: 12px 14px 12px 48px;
    font-size: 0.88rem;
  }

  .rule-list li::before,
  .bans-list li::before {
    left: 11px;
    width: 26px;
    height: 26px;
  }
}
</style>
