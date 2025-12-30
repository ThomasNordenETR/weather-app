// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  srcDir: 'app',
  pages: true,
  devServer: {
    host: 'localhost'
  },
  build: {
    transpile: ['naive-ui', 'vueuc', '@css-render/vue3-ssr']
  },
  vite: {
    optimizeDeps: {
      include: ['naive-ui', 'vueuc', '@juggle/resize-observer']
    }
  }
})
