// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/image'],
  app: {
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'Цены варпов DarkGalaxy',
      meta: [
        { name: 'theme-color', content: '#060911' },
        {
          name: 'description',
          content: 'Официальный справочник цен варпов, правил торговли и калькулятор обмена ресурсов сервера DarkGalaxy.'
        }
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap'
        }
      ]
    }
  },
  image: {
    provider: 'vercel',
    quality: 100,
    format: ['webp'],
    ipx: {
      modifiers: {
        quality: '100',
        // @ts-ignore
        lossless: true 
      }
    }
  }
})