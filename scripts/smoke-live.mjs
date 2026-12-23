/* دخان مباشر على النسخة المنشورة — يتحقق من المسارات والبيانات الحقيقية بعد النشر.
   التشغيل: node scripts/smoke-live.mjs
   أو محلياً: SMOKE_BASE=http://localhost:4173/quran-app/ node scripts/smoke-live.mjs */
import { chromium } from '@playwright/test'

const BASE = process.env.SMOKE_BASE ?? 'https://dhariq.github.io/quran-app/'
const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1360, height: 860 },
  locale: 'ar',
  serviceWorkers: 'block',
})
const page = await context.newPage()
const results = []
function ok(name, detail = '') {
  results.push({ name, detail })
  console.log(`ok   ${name}${detail ? ` — ${detail}` : ''}`)
}

// 1) الرئيسية: ١١٤ سورة من البيانات الحقيقية
await page.goto(BASE, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => document.querySelectorAll('.surah-card').length === 114, null, { timeout: 30_000 })
ok('home', '114 surah cards')

// 2) رابط آية مباشر + تحميل الطبري والقرطبي سورةً سورة
await page.goto(`${BASE}surah/2?a=255&tafsir=1`, { waitUntil: 'domcontentloaded' })
const panel = page.locator('.tafsir-panel')
await panel.locator('.tafsir-text').waitFor({ timeout: 30_000 })
const waitSurahFile = (slug) =>
  page.waitForResponse((r) => r.url().includes(`/data/tafsir/${slug}/2.json`) && r.ok(), { timeout: 60_000 })

let pending = waitSurahFile('tabari')
await panel.getByRole('tab', { name: 'الطبري' }).click()
await pending
await page.waitForFunction(() => (document.querySelector('.tafsir-text')?.textContent ?? '').length > 100)

pending = waitSurahFile('qurtubi')
await panel.getByRole('tab', { name: 'القرطبي' }).click()
await pending
await page.waitForFunction(() => (document.querySelector('.tafsir-text')?.textContent ?? '').length > 100)
ok('reader', 'ayah 2:255 deep link + Tabari/Qurtubi')

// 3) ترجمة المعاني تحت الآيات
await context.addInitScript(() => {
  const raw = localStorage.getItem('quran.prefs.v1')
  const prefs = raw ? JSON.parse(raw) : {}
  prefs.translation = 'en-sahih'
  localStorage.setItem('quran.prefs.v1', JSON.stringify(prefs))
})
await page.goto(`${BASE}surah/1`, { waitUntil: 'domcontentloaded' })
await page.waitForFunction(() => document.querySelectorAll('.ayah-trans').length === 7, null, { timeout: 30_000 })
ok('translation', '7 translated ayahs in Al-Fatiha')

// 4) البحث داخل التفسير
await page.goto(`${BASE}search`, { waitUntil: 'domcontentloaded' })
await page.getByRole('tab', { name: 'التفسير', exact: true }).click()
await page.locator('.search-wrap input[type="search"]').fill('التقوى')
await page.locator('.hit-card').first().waitFor({ timeout: 60_000 })
const hits = await page.locator('.hit-card').count()
ok('search-tafsir', `${hits} hits`)

// 5) صفحة المصادر والتراخيص
await page.goto(`${BASE}sources`, { waitUntil: 'domcontentloaded' })
await page.locator('.source-card').first().waitFor({ timeout: 30_000 })
const cards = await page.locator('.source-card').count()
if (cards !== 10) throw new Error(`sources: expected 10 cards, got ${cards}`)
ok('sources', `${cards} sections`)

// 6) الأذكار: التصنيفات الست وفئة «أذكار أخرى»
await page.goto(`${BASE}adhkar`, { waitUntil: 'domcontentloaded' })
const tabs = page.locator('.adhkar-tabs button')
await tabs.nth(5).waitFor({ timeout: 30_000 })
const tabCount = await tabs.count()
if (tabCount !== 6) throw new Error(`adhkar: expected 6 tabs, got ${tabCount}`)
await tabs.nth(5).click()
await page.locator('.dhikr-card').first().waitFor({ timeout: 30_000 })
const otherCards = await page.locator('.dhikr-card').count()
if (otherCards < 15) throw new Error(`adhkar: expected at least 15 other adhkar, got ${otherCards}`)
ok('adhkar', `6 categories, ${otherCards} other adhkar`)

await browser.close()
console.log(`\nlive smoke passed: ${results.length} checks on ${BASE}`)
