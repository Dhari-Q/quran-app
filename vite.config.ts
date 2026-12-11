import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// في الإنتاج يُخدم التطبيق من مجلد فرعي على GitHub Pages (/quran-app/)
// وفي التطوير من الجذر كما هو معتاد
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === 'production' ? '/quran-app/' : '/',
  server: { port: 5199, host: true },
  preview: { port: 4173, host: true },
  build: { chunkSizeWarningLimit: 2600 },
}))
