<template>
  <div class="sticky-toolbar" :style="accentStyle">
    <div class="toolbar-main">
      <div class="search-input-container">
        <svg class="search-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </svg>

        <input
          ref="inputRef"
          :value="modelValue"
          type="text"
          class="search-input"
          :placeholder="placeholder"
          @input="$emit('update:modelValue', $event.target.value)"
          @keydown.esc="onEsc"
        />

        <kbd v-if="!modelValue" class="shortcut-hint" title="Нажмите / для быстрого поиска">/</kbd>

        <button
          v-else
          type="button"
          class="search-clear"
          aria-label="Очистить поиск"
          title="Очистить"
          @click="clearSearch"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"
            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div class="toolbar-right">
        <span v-if="resultLabel" class="result-pill">{{ resultLabel }}</span>

        <div class="view-toggle" role="group" aria-label="Режим отображения">
          <button
            type="button"
            class="view-btn"
            :class="{ 'is-active': !compact }"
            title="Список"
            aria-label="Отображать списком"
            @click="$emit('update:compact', false)"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" aria-hidden="true">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <circle cx="4" cy="6" r="1" fill="currentColor" />
              <circle cx="4" cy="12" r="1" fill="currentColor" />
              <circle cx="4" cy="18" r="1" fill="currentColor" />
            </svg>
            <span class="view-btn-label">Список</span>
          </button>

          <button
            type="button"
            class="view-btn"
            :class="{ 'is-active': compact }"
            title="Компактная сетка"
            aria-label="Отображать сеткой"
            @click="$emit('update:compact', true)"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
            <span class="view-btn-label">Сетка</span>
          </button>
        </div>
      </div>
    </div>

    <div v-if="$slots.filters" class="toolbar-filters">
      <slot name="filters" />
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  },
  compact: {
    type: Boolean,
    default: false
  },
  placeholder: {
    type: String,
    default: 'Поиск предмета или цены...'
  },
  resultLabel: {
    type: String,
    default: ''
  },
  accent: {
    type: String,
    default: '#22d3ee'
  }
})

const emit = defineEmits(['update:modelValue', 'update:compact'])

const inputRef = ref(null)

const accentStyle = computed(() => ({
  '--tb-accent': props.accent || '#22d3ee'
}))

const clearSearch = () => {
  emit('update:modelValue', '')
  inputRef.value?.focus()
}

const onEsc = () => {
  if (props.modelValue) {
    emit('update:modelValue', '')
  } else {
    inputRef.value?.blur()
  }
}

const onGlobalKey = (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return
  const tag = document.activeElement?.tagName?.toLowerCase()
  if (tag === 'input' || tag === 'textarea' || document.activeElement?.isContentEditable) return
  if (!inputRef.value || inputRef.value.offsetParent === null) return
  e.preventDefault()
  inputRef.value.focus()
}

onMounted(() => window.addEventListener('keydown', onGlobalKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKey))
</script>

<style scoped>
.sticky-toolbar {
  position: sticky;
  top: 12px;
  z-index: 30;
  background: rgba(9, 13, 23, 0.88);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-radius: 16px;
  padding: 14px 16px;
  margin-bottom: 24px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 12px 34px -14px rgba(0, 0, 0, 0.75);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar-main {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.search-input-container {
  position: relative;
  flex: 1;
  min-width: 220px;
}

.search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: #64748b;
  pointer-events: none;
  transition: color 0.2s ease;
}

.search-input-container:focus-within .search-icon {
  color: color-mix(in srgb, var(--tb-accent) 75%, #ffffff 25%);
}

.search-input {
  width: 100%;
  padding: 11px 42px 11px 42px;
  border-radius: 11px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.09);
  color: #f8fafc;
  font-size: 0.94rem;
  outline: none;
  transition: border-color 0.2s ease, background 0.2s ease, box-shadow 0.2s ease;
}

.search-input:focus {
  border-color: color-mix(in srgb, var(--tb-accent) 70%, #ffffff 30%);
  background: rgba(255, 255, 255, 0.06);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--tb-accent) 16%, transparent);
}

.search-input::placeholder {
  color: #64748b;
}

.shortcut-hint {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  color: #64748b;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 6px;
  padding: 2px 7px;
  pointer-events: none;
}

.search-clear {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.06);
  border: none;
  color: #94a3b8;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background 0.15s ease, color 0.15s ease;
}

.search-clear:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}

.result-pill {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 0.78rem;
  font-weight: 600;
  color: #cbd5e1;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  padding: 7px 11px;
  border-radius: 9px;
  white-space: nowrap;
}

.view-toggle {
  display: inline-flex;
  padding: 3px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.08);
  gap: 2px;
}

.view-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 7px;
  border: none;
  background: transparent;
  color: #94a3b8;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.view-btn:hover {
  color: #e2e8f0;
}

.view-btn.is-active {
  background: color-mix(in srgb, var(--tb-accent) 18%, rgba(255, 255, 255, 0.08));
  color: #ffffff;
}

.toolbar-filters {
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding-top: 10px;
}

@media (max-width: 900px) {
  .sticky-toolbar {
    top: 68px;
    padding: 12px;
    border-radius: 14px;
  }

  .shortcut-hint {
    display: none;
  }
}

@media (max-width: 600px) {
  .toolbar-right {
    width: 100%;
    justify-content: space-between;
  }

  .view-btn-label {
    display: none;
  }
}
</style>
