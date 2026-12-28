import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const proxy = { '/api': 'http://127.0.0.1:18765' }
export default defineConfig({
  plugins: [vue()],
  base: '/',
  server: { proxy },
  preview: { proxy },
  build: {
    rollupOptions: { output: {
      manualChunks(id) {
        if (id.includes('/echarts/') || id.includes('/zrender/')) return 'charts'
        if (id.includes('/node_modules/@vue/') || id.includes('/node_modules/vue/')) return 'vue'
      }
    }}
  }
})
