export const UseTabs = () => {
  const { data: rawData, pending, error, refresh } = useFetch('/data/tabs.json', {
    key: 'tabs',
    server: false,
    default: () => ({})
  })

  const trimString = (value) =>
    typeof value === 'string' ? value.trim() : value

  const normalizeTheme = (theme = {}) =>
    Object.fromEntries(
      Object.entries(theme || {}).map(([key, value]) => [
        key.trim(),
        trimString(value)
      ])
    )

  const normalizeItem = (item = {}) => ({
    name: trimString(item.name ?? ''),
    price: trimString(item.price ?? '')
  })

  const data = computed(() => {
    const raw = rawData.value ?? {}

    return Object.fromEntries(
      Object.entries(raw).map(([key, tab]) => [
        key.trim(),
        {
          ...tab,
          name: trimString(tab.name ?? key),
          page_image: trimString(tab.page_image ?? ''),
          slot_image: trimString(tab.slot_image ?? ''),
          theme: normalizeTheme(tab.theme),
          items: Array.isArray(tab.items)
            ? tab.items.map(normalizeItem)
            : []
        }
      ])
    )
  })

  return {
    data,
    pending,
    error,
    refresh
  }
}