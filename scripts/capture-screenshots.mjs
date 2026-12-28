/* يلتقط لقطات README من نسخة الإنتاج (dist) — يتطلب بناءً مسبقاً: npm run build
   التشغيل: node scripts/capture-screenshots.mjs */
import { mkdir } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { preview } from 'vite'
import { chromium } from '@playwright/test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'docs', 'screenshots')
const PORT = 4180

await mkdir(OUT, { recursive: true })
const server = await preview({ root: ROOT, preview: { port: PORT, strictPort: true } })
const BASE = `http://localhost:${PORT}/quran-app/`
const browser = await chromium.launch()

async function open(prefs = {}, extra = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1360, height: 860 },
    deviceScaleFactor: 1,
    locale: 'ar',
    serviceWorkers: 'block',
    ...extra,
  })
  if (Object.keys(prefs).length) {
    await ctx.addInitScript((p) => {
      localStorage.setItem('quran.prefs.v1', JSON.stringify(p))
    }, prefs)
  }
  const page = await ctx.newPage()
  return { ctx, page }
}

async function settle(page, ms = 500) {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(ms)
}

async function shot(page, name) {
  await settle(page)
  await page.screenshot({ path: join(OUT, name) })
  console.log('saved', name)
}

// 1) الرئيسية
{
  const { ctx, page } = await open()
  await page.goto(BASE)
  await page.locator('.surah-card').first().waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.surah-card').length === 114)
  await shot(page, 'home.png')
  await ctx.close()
}

// 2) قراءة سورة الفاتحة مع ترجمة المعاني
{
  const { ctx, page } = await open({ translation: 'en-sahih' })
  await page.goto(`${BASE}surah/1`)
  await page.locator('.ayah-trans').first().waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.ayah-trans').length === 7)
  await shot(page, 'translation.png')
  await ctx.close()
}

// 3) لوحة التفسير (الجامع لأحكام القرآن للقرطبي)
{
  const { ctx, page } = await open({ tafsir: 'qurtubi' })
  await page.goto(`${BASE}surah/1?a=1&tafsir=1`)
  await page.locator('.tafsir-panel.open .tafsir-text').waitFor()
  await page.waitForFunction(() => (document.querySelector('.tafsir-text')?.textContent ?? '').length > 100)
  await shot(page, 'tafsir.png')
  await ctx.close()
}

// 3b) translated tafsir (Al-Mukhtasar in English, LTR)
{
  const { ctx, page } = await open({ tafsir: 'mukhtasar-en' })
  await page.goto(`${BASE}surah/1?a=1&tafsir=1`)
  await page.locator('.tafsir-panel.open .tafsir-text').waitFor()
  await page.waitForFunction(() => {
    const el = document.querySelector('.tafsir-text')
    return el?.getAttribute('dir') === 'ltr' && (el.textContent ?? '').length > 100
  })
  await shot(page, 'tafsir-en.png')
  await ctx.close()
}

// 4) البحث في كتب التفسير
{
  const { ctx, page } = await open({ tafsir: 'muyassar' })
  await page.goto(`${BASE}search`)
  await page.getByRole('tab', { name: 'التفسير', exact: true }).click()
  await page.locator('.search-wrap input[type="search"]').fill('التقوى')
  await page.locator('.hit-card').first().waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.hit-card').length > 3)
  await shot(page, 'search-tafsir.png')
  await ctx.close()
}

// 5) المصحف صفحة بصفحة
{
  const { ctx, page } = await open()
  await page.goto(`${BASE}page/1`)
  await page.locator('.page-text').waitFor()
  await page.waitForFunction(() => (document.querySelector('.page-text')?.textContent ?? '').length > 50)
  await shot(page, 'mushaf.png')
  await ctx.close()
}

// 6) أوقات الصلاة والقبلة (مكة المكرمة — موقع تجريبي)
{
  const { ctx, page } = await open(
    {},
    { geolocation: { latitude: 21.4225, longitude: 39.8262 }, permissions: ['geolocation'] },
  )
  await page.goto(`${BASE}prayer`)
  await page.locator('.locate-card .btn.gold').click()
  await page.locator('.prayer-cell').first().waitFor()
  await shot(page, 'prayer.png')
  await ctx.close()
}

// 7) فهرس الأجزاء الثلاثين (مع تقدّم قراءة مُ seeded من الورد)
{
  const { ctx, page } = await open()
  await page.addInitScript(() => {
    localStorage.setItem(
      'quran.wird.v1',
      JSON.stringify({
        plan: 30,
        start: '2026-12-01',
        pages: { '2026-12-24': [1, 2, 3, 4, 5, 6, 7], '2026-12-25': [8, 9, 10] },
      }),
    )
  })
  await page.goto(`${BASE}juz`)
  await page.locator('.juz-card').first().waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.juz-card').length === 30)
  await shot(page, 'juz.png')
  await ctx.close()
}

// 8) العلامات المرجعية (بعلمات تجريبية على جهاز الزائر)
{
  const { ctx, page } = await open()
  await page.addInitScript(() => {
    localStorage.setItem(
      'quran.bookmarks.v1',
      JSON.stringify([
        { surah: 1, ayah: 6, ts: 2 },
        { surah: 2, ayah: 255, ts: 1 },
      ]),
    )
  })
  await page.goto(`${BASE}bookmarks`)
  await page.locator('.note-ayah').first().waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.note-ayah').length === 2)
  await shot(page, 'bookmarks.png')
  await ctx.close()
}

// 9) rights & sources — scroll to show the rights card
{
  const { ctx, page } = await open()
  await page.goto(`${BASE}sources`)
  await page.locator('.source-card').first().waitFor()
  await page.waitForFunction(() => document.querySelectorAll('.source-card').length === 11)
  await page.locator('.rights-card').scrollIntoViewIfNeeded()
  await page.evaluate(() => document.querySelector('.rights-card')?.scrollIntoView({ block: 'center' }))
  await shot(page, 'sources.png')
  await ctx.close()
}

await browser.close()
await server.close()
console.log('done')
