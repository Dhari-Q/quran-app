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

// 5) البحث في ترجمات المعاني + فتح الآية بالترجمة المختارة
await page.goto(`${BASE}search`, { waitUntil: 'domcontentloaded' })
await page.getByRole('tab', { name: 'الترجمة', exact: true }).click()
await page.locator('.search-tafsirs button').first().waitFor({ timeout: 30_000 })
const transButtons = await page.locator('.search-tafsirs button').count()
if (transButtons !== 8) throw new Error(`translations: expected 8 choices, got ${transButtons}`)
await page.locator('.search-wrap input[type="search"]').fill('mercy')
const transHits = page.locator('.hit-card')
await transHits.first().waitFor({ timeout: 60_000 })
const transHref = await transHits.first().getAttribute('href')
if (!transHref?.includes('translation=en-sahih')) throw new Error(`translation href unexpected: ${transHref}`)
const transHitCount = await transHits.count()
await transHits.first().click()
await page.locator('.ayah.active .ayah-trans').first().waitFor({ timeout: 30_000 })
ok('search-translation', `${transHitCount} hits, opens ayah with translation`)

// 6) صفحة العلامات المرجعية (نزرع علامة في التخزين المحلي)
await context.addInitScript(() => {
  if (!localStorage.getItem('quran.bookmarks.v1')) {
    localStorage.setItem('quran.bookmarks.v1', JSON.stringify([{ surah: 2, ayah: 255, ts: 1 }]))
  }
})
await page.goto(`${BASE}bookmarks`, { waitUntil: 'domcontentloaded' })
await page.locator('.note-card').first().waitFor({ timeout: 30_000 })
const bmCount = await page.locator('.note-card').count()
if (bmCount !== 1) throw new Error(`bookmarks: expected 1 card, got ${bmCount}`)
const bmRef = await page.locator('.note-card .note-ref').first().innerText()
if (!bmRef.includes('٢٥٥') || !bmRef.includes('البَقَرَةِ')) throw new Error(`bookmarks: unexpected reference "${bmRef}"`)
if ((await page.locator('.note-card .note-ayah').first().innerText()).trim().length < 20)
  throw new Error('bookmarks: missing ayah text')
ok('bookmarks', '1 bookmark card with ayah text')

// 7) صفحة المصادر والتراخيص
await page.goto(`${BASE}sources`, { waitUntil: 'domcontentloaded' })
await page.locator('.source-card').first().waitFor({ timeout: 30_000 })
const cards = await page.locator('.source-card').count()
if (cards !== 10) throw new Error(`sources: expected 10 cards, got ${cards}`)
ok('sources', `${cards} sections`)

// 8) الأذكار: التصنيفات الست وفئة «أذكار أخرى»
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

// 9) فهرس الأجزاء الثلاثين
await page.goto(`${BASE}juz`, { waitUntil: 'domcontentloaded' })
const juzCards = page.locator('.juz-card')
await juzCards.first().waitFor({ timeout: 30_000 })
const juzCount = await juzCards.count()
if (juzCount !== 30) throw new Error(`juz: expected 30 cards, got ${juzCount}`)
await juzCards.nth(29).click()
await page.waitForURL(/\/page\/582$/, { timeout: 15_000 })
await page.locator('.page-foot .side').first().waitFor({ timeout: 30_000 })
const juzFoot = await page.locator('.page-foot .side').first().innerText()
if (!juzFoot.includes('٣٠')) throw new Error(`juz: unexpected page footer "${juzFoot}"`)
ok('juz', '30 juz, last opens page 582')

// 10) قائمة اللغات: أربع لغات، والتبديل إلى الإندونيسية ثم العودة للعربية
await page.locator('.lang-btn').click()
const langOptions = page.locator('.lang-pop [role="menuitemradio"]')
await langOptions.first().waitFor({ timeout: 15_000 })
const langCount = await langOptions.count()
if (langCount !== 4) throw new Error(`languages: expected 4 choices, got ${langCount}`)
await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'Bahasa Indonesia' }).click()
await page.waitForFunction(() => document.documentElement.lang === 'id', null, { timeout: 10_000 })
if ((await page.locator('.brand-title').innerText()).trim() !== 'Al-Quran Karim')
  throw new Error('languages: Indonesian brand text missing')
await page.locator('.lang-btn').click()
await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'العربية' }).click()
await page.waitForFunction(() => document.documentElement.lang === 'ar', null, { timeout: 10_000 })
ok('languages', '4 UI languages; Indonesian switches and returns to Arabic')

await browser.close()
console.log(`\nlive smoke passed: ${results.length} checks on ${BASE}`)
