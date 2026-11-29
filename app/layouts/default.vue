<template>
  <div class="app-shell">
    <!-- Мобильная верхняя панель -->
    <header class="mobile-topbar">
      <NuxtLink to="/" class="mobile-brand" @click="closeMenu">
        <img src="/favicon.png" alt="" class="brand-icon-img" width="20" height="20" />
        <span class="mobile-brand-text">{{ mobileTitle }}</span>
      </NuxtLink>

      <div class="mobile-actions">
        <NuxtLink
          v-if="route.path !== '/converter'"
          to="/converter"
          class="mobile-quick-btn"
          aria-label="Конвертация цен"
          title="Конвертация цен"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M16 3l4 4-4 4" />
            <path d="M20 7H4" />
            <path d="M8 21l-4-4 4-4" />
            <path d="M4 17h16" />
          </svg>
        </NuxtLink>

        <button
          type="button"
          class="mm-btn"
          :class="{ 'is-open': isOpen }"
          :aria-expanded="isOpen"
          aria-controls="app-sidebar"
          aria-label="Меню"
          @click="toggleMenu"
        >
          <span class="mm-btn-line"></span>
          <span class="mm-btn-line"></span>
          <span class="mm-btn-line"></span>
        </button>
      </div>
    </header>

    <!-- Затемнение при открытом мобильном меню -->
    <Transition name="fade">
      <div v-if="isOpen" class="mobile-backdrop" aria-hidden="true" @click="closeMenu" />
    </Transition>

    <!-- Сайдбар -->
    <aside
      id="app-sidebar"
      class="sidebar"
      :class="{ 'is-mobile-open': isOpen }"
      aria-label="Навигация"
    >
      <div class="sidebar-header">
        <NuxtLink to="/" class="brand-link" @click="closeMenu">
          <img src="/favicon.png" alt="" class="brand-icon-img" width="22" height="22" />
          <span class="logo-text">Цены варпов DarkGalaxy</span>
        </NuxtLink>

        <button
          type="button"
          class="drawer-close"
          aria-label="Закрыть меню"
          @click="closeMenu"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <nav class="sidebar-nav">
        <NuxtLink
          to="/"
          class="sidebar-link"
          :class="{ 'is-active': route.path === '/' }"
          @click="closeMenu"
        >
          <span class="nav-label">Главная</span>
        </NuxtLink>

        <NuxtLink
          to="/converter"
          class="sidebar-link"
          :class="{ 'is-active': route.path === '/converter' }"
          @click="closeMenu"
        >
          <span class="nav-label">Конвертация цен</span>
        </NuxtLink>

        <NuxtLink
          to="/all"
          class="sidebar-link"
          :class="{ 'is-active': route.path === '/all' }"
          @click="closeMenu"
        >
          <span class="nav-label">Все разделы</span>
          <span v-if="totalItems > 0" class="nav-count">{{ totalItems }}</span>
        </NuxtLink>

        <div class="nav-divider" aria-hidden="true"></div>

        <NuxtLink
          v-for="[key, tab] in tabs"
          :key="key"
          :to="`/${key}`"
          class="sidebar-link sidebar-link--mod"
          :class="{ 'is-active': activeTabKey === key }"
          :style="{ '--mod-accent': tab.theme?.accent || '#cbd5e1' }"
          @click="closeMenu"
        >
          <img
            :src="tab.slot_image || '/data/undefined_tab.png'"
            :alt="tab.name"
            class="mod-slot-img"
            loading="lazy"
          />
          <span class="nav-label">{{ tab.name }}</span>
          <span class="nav-count">{{ tab.items?.length || 0 }}</span>
        </NuxtLink>
      </nav>

      <div class="sidebar-footer">
        <p class="footer-hint">
          Для подачи заявки создайте тикет в Discord с темой:<br />
          <strong>«Одобрение варпа»</strong> или <strong>«Обмен»</strong>
        </p>

        <a
          :href="discordTicketUrl"
          class="footer-btn primary"
          target="_blank"
          rel="noopener noreferrer"
          @click="closeMenu"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
            />
          </svg>
          Одобрение варпа
        </a>

        <a
          :href="discordTicketUrl"
          class="footer-btn secondary"
          target="_blank"
          rel="noopener noreferrer"
          @click="closeMenu"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M17 1l4 4-4 4" />
            <path d="M3 11V9a4 4 0 0 1 4-4h14" />
            <path d="M7 23l-4-4 4-4" />
            <path d="M21 13v2a4 4 0 0 1-4 4H3" />
          </svg>
          Предложение обменов
        </a>
      </div>
    </aside>

    <!-- Основной контент -->
    <main class="content">
      <slot />
    </main>
  </div>
</template>

<script setup>
import { UseTabs } from '~/compansable/tabs'

const discordTicketUrl =
  'https://discord.com/channels/1285150074636206110/1285150074686410809/1539585574237904947'

const route = useRoute()
const { data: tabsInfo } = UseTabs()

const tabs = computed(() => Object.entries(tabsInfo.value || {}))
const totalItems = computed(() =>
  tabs.value.reduce((sum, [, tab]) => sum + (tab.items?.length || 0), 0)
)

const activeTabKey = computed(() => {
  if (!route.params.tabs) return ''
  try {
    return decodeURIComponent(String(route.params.tabs))
  } catch {
    return String(route.params.tabs)
  }
})

const mobileTitle = computed(() => {
  if (route.path === '/') return 'Цены варпов DarkGalaxy'
  if (route.path === '/converter') return 'Конвертация цен'
  if (route.path === '/all') return 'Все разделы'
  return tabsInfo.value?.[activeTabKey.value]?.name || 'DarkGalaxy'
})

const isOpen = ref(false)
const toggleMenu = () => { isOpen.value = !isOpen.value }
const closeMenu = () => { isOpen.value = false }

watch(() => route.fullPath, () => {
  isOpen.value = false
})

watch(isOpen, (open) => {
  if (import.meta.client) {
    document.body.style.overflow = open ? 'hidden' : ''
  }
})

const onKeyDown = (e) => {
  if (e.key === 'Escape' && isOpen.value) {
    closeMenu()
  }
}

onMounted(() => window.addEventListener('keydown', onKeyDown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})
</script>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  padding-left: 272px;
  background-color: #07090e;
  color: #e5eaf2;
  position: relative;
  isolation: isolate;
}

.mobile-topbar,
.mobile-backdrop {
  display: none;
}

.sidebar {
  width: 272px;
  height: 100vh;
  height: 100dvh;
  position: fixed;
  top: 0;
  left: 0;
  background: #0b0e16;
  border-right: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
  padding: 20px 14px 16px;
  z-index: 60;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 6px 16px;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.07);
}

.brand-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: #f1f5f9;
  min-width: 0;
  flex: 1;
}

.brand-icon-img {
  display: block;
  object-fit: contain;
  image-rendering: pixelated;
  flex-shrink: 0;
}

.logo-text {
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #f1f5f9;
  line-height: 1.25;
}

.drawer-close {
  display: none;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  flex: 1;
  min-height: 0;
  padding: 12px 2px;
  scrollbar-width: thin;
  scrollbar-color: rgba(148, 163, 184, 0.2) transparent;
}

.sidebar-nav::-webkit-scrollbar {
  width: 4px;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.2);
  border-radius: 4px;
}

.nav-divider {
  height: 1px;
  background: rgba(255, 255, 255, 0.07);
  margin: 8px 6px;
  flex-shrink: 0;
}

.sidebar-link {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 8px 10px;
  border-radius: 7px;
  color: #94a3b8;
  text-decoration: none;
  font-weight: 500;
  font-size: 0.9rem;
  border: 1px solid transparent;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.sidebar-link:hover {
  background: rgba(255, 255, 255, 0.045);
  color: #f1f5f9;
}

.sidebar-link.is-active {
  background: rgba(255, 255, 255, 0.07);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.14);
}

.sidebar-link--mod.is-active {
  background: color-mix(in srgb, var(--mod-accent, #cbd5e1) 12%, rgba(255, 255, 255, 0.03));
  border-color: color-mix(in srgb, var(--mod-accent, #cbd5e1) 40%, rgba(255, 255, 255, 0.1));
}

.mod-slot-img {
  width: 18px;
  height: 18px;
  object-fit: contain;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  flex-shrink: 0;
}

.nav-label {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-count {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 0.74rem;
  color: #64748b;
  flex-shrink: 0;
}

.sidebar-link.is-active .nav-count {
  color: #cbd5e1;
}

.sidebar-footer {
  flex-shrink: 0;
  margin-top: auto;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.footer-hint {
  font-size: 0.75rem;
  color: #7c8aa0;
  line-height: 1.4;
  text-align: center;
  margin: 0 0 2px;
}

.footer-hint strong {
  color: #cbd5e1;
  font-weight: 600;
}

.footer-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 12px;
  border-radius: 7px;
  font-size: 0.84rem;
  font-weight: 600;
  text-decoration: none;
  transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
  white-space: nowrap;
}

.footer-btn.primary {
  background: rgba(255, 255, 255, 0.06);
  color: #e2e8f0;
  border: 1px solid rgba(255, 255, 255, 0.14);
}

.footer-btn.primary:hover {
  background: rgba(255, 255, 255, 0.11);
  border-color: rgba(255, 255, 255, 0.28);
  color: #ffffff;
}

.footer-btn.secondary {
  background: transparent;
  color: #94a3b8;
  border: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-btn.secondary:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.2);
  color: #e2e8f0;
}

.content {
  flex: 1;
  min-width: 0;
  padding: 28px 32px 60px;
  position: relative;
  z-index: 1;
}

@media (max-width: 900px) {
  .app-shell {
    padding-left: 0;
    padding-top: 56px;
  }

  .mobile-topbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 56px;
    padding: 0 14px;
    background: #0b0e16;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    z-index: 80;
  }

  .mobile-brand {
    display: flex;
    align-items: center;
    gap: 9px;
    text-decoration: none;
    color: #f1f5f9;
    min-width: 0;
    flex: 1;
  }

  .mobile-brand-text {
    font-weight: 700;
    font-size: 0.94rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .mobile-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
  }

  .mobile-quick-btn,
  .mm-btn {
    width: 38px;
    height: 38px;
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: #e2e8f0;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    text-decoration: none;
  }

  .mm-btn {
    gap: 5px;
  }

  .mm-btn-line {
    display: block;
    width: 17px;
    height: 2px;
    background: #e2e8f0;
    border-radius: 1px;
    transition: transform 0.2s ease, opacity 0.2s ease;
  }

  .mm-btn.is-open .mm-btn-line:nth-child(1) {
    transform: translateY(7px) rotate(45deg);
  }

  .mm-btn.is-open .mm-btn-line:nth-child(2) {
    opacity: 0;
  }

  .mm-btn.is-open .mm-btn-line:nth-child(3) {
    transform: translateY(-7px) rotate(-45deg);
  }

  .mobile-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(3, 5, 10, 0.72);
    z-index: 90;
  }

  .sidebar {
    width: min(300px, 85vw);
    z-index: 100;
    transform: translateX(-104%);
    transition: transform 0.22s ease;
  }

  .sidebar.is-mobile-open {
    transform: translateX(0);
  }

  .drawer-close {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border-radius: 7px;
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid rgba(255, 255, 255, 0.09);
    color: #94a3b8;
    cursor: pointer;
  }

  .content {
    padding: 18px 14px 44px;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
