import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { readdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

/**
 * يكتب قائمة بكل ملفات الحزمة (JS/CSS) في `assets-manifest.json` بعد البناء،
 * كي يخزّنها Service Worker مسبقاً وتعمل كل الصفحات (المقسّمة والمحمَّلة عند الطلب) دون اتصال من أول زيارة.
 */
function assetsManifest(): Plugin {
  let outDir = 'dist'
  return {
    name: 'assets-manifest',
    apply: 'build',
    configResolved(config) {
      outDir = config.build.outDir
    },
    async closeBundle() {
      const dir = join(outDir, 'assets')
      const files = (await readdir(dir))
        .filter((f) => /\.(js|css)$/.test(f))
        .sort()
        .map((f) => `assets/${f}`)
      await writeFile(join(outDir, 'assets-manifest.json'), JSON.stringify(files), 'utf8')
    },
  }
}

// في الإنتاج يُخدم التطبيق من مجلد فرعي على GitHub Pages (/quran-app/)
// وفي التطوير من الجذر كما هو معتاد
export default defineConfig(({ mode }) => ({
  plugins: [react(), assetsManifest()],
  base: mode === 'production' ? '/quran-app/' : '/',
  server: { port: 5199, host: true },
  preview: { port: 4173, host: true },
  build: { chunkSizeWarningLimit: 2600 },
}))
