/* دخان مباشر على النسخة المنشورة — يتحقق من المسارات والبيانات الحقيقية بعد النشر.
   التشغيل: node scripts/smoke-live.mjs
   أو محلياً: SMOKE_BASE=http://localhost:4173/quran-app/ node scripts/smoke-live.mjs */
import { readFile } from 'node:fs/promises'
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

// 2) رابط آية مباشر + تحميل القرطبي سورةً سورة
await page.goto(`${BASE}surah/2?a=255&tafsir=1`, { waitUntil: 'domcontentloaded' })
const panel = page.locator('.tafsir-panel')
await panel.locator('.tafsir-text').waitFor({ timeout: 30_000 })
const waitSurahFile = (slug) =>
  page.waitForResponse((r) => r.url().includes(`/data/tafsir/${slug}/2.json`) && r.ok(), { timeout: 60_000 })

const tafsirPicker = panel.locator('.tafsir-picker').first()
if ((await tafsirPicker.locator('option').count()) !== 16) throw new Error('reader: expected 16 tafsir choices')

let pending = waitSurahFile('qurtubi')
await tafsirPicker.selectOption('qurtubi')
await pending
await page.waitForFunction(() => (document.querySelector('.tafsir-text')?.textContent ?? '').length > 100)

// ترجمة تفسيرية كاملة (المختصر بالإنجليزية) بالاتجاه الصحيح
pending = waitSurahFile('mukhtasar-en')
await tafsirPicker.selectOption('mukhtasar-en')
await pending
await page.waitForFunction(() => (document.querySelector('.tafsir-text')?.textContent ?? '').length > 100)
const tafsirDir = await panel.locator('.tafsir-text').getAttribute('dir')
const tafsirLang = await panel.locator('.tafsir-text').getAttribute('lang')
if (tafsirDir !== 'ltr' || tafsirLang !== 'en')
  throw new Error(`reader: translated tafsir attributes unexpected (${tafsirDir}/${tafsirLang})`)
ok('reader', 'ayah 2:255 deep link + Qurtubi + translated Al-Mukhtasar (en)')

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

// 4) البحث داخل التفسير (العربية ثم ترجمة إنجليزية)
await page.goto(`${BASE}search`, { waitUntil: 'domcontentloaded' })
await page.getByRole('tab', { name: 'التفسير', exact: true }).click()
const searchTafsirPicker = page.locator('.search-tafsir-select select')
if ((await searchTafsirPicker.locator('option').count()) !== 16) throw new Error('search: expected 16 tafsir choices')
await searchTafsirPicker.selectOption('muyassar')
await page.locator('.search-wrap input[type="search"]').fill('التقوى')
await page.locator('.hit-card').first().waitFor({ timeout: 60_000 })
const hits = await page.locator('.hit-card').count()
await searchTafsirPicker.selectOption('mukhtasar-en')
await page.locator('.search-wrap input[type="search"]').fill('mercy')
await page.waitForFunction(() => document.querySelector('.hit-card .hit-text')?.getAttribute('dir') === 'ltr', null, {
  timeout: 60_000,
})
ok('search-tafsir', `${hits} Arabic hits + translated tafsir search (en, LTR)`)

// 5) البحث في ترجمات المعاني + فتح الآية بالترجمة المختارة + جميع الترجمات
await page.goto(`${BASE}search`, { waitUntil: 'domcontentloaded' })
await page.getByRole('tab', { name: 'الترجمة', exact: true }).click()
await page.locator('.search-tafsirs button').first().waitFor({ timeout: 30_000 })
const transButtons = await page.locator('.search-tafsirs button').count()
if (transButtons !== 10) throw new Error(`translations: expected 10 choices (all + 9), got ${transButtons}`)
await page.locator('.search-wrap input[type="search"]').fill('mercy')
const transHits = page.locator('.hit-card')
await transHits.first().waitFor({ timeout: 60_000 })
const transHref = await transHits.first().getAttribute('href')
if (!transHref?.includes('translation=en-sahih')) throw new Error(`translation href unexpected: ${transHref}`)
const transHitCount = await transHits.count()
await transHits.first().click()
await page.locator('.ayah.active .ayah-trans').first().waitFor({ timeout: 30_000 })
await page.goBack({ waitUntil: 'domcontentloaded' })
await page.getByRole('tab', { name: 'الترجمة', exact: true }).click()
await page.locator('.search-tafsirs button').filter({ hasText: 'جميع الترجمات' }).click()
await page.locator('.search-wrap input[type="search"]').fill('Allah')
await page
  .locator('.hit-card .hit-src')
  .filter({ hasText: 'Saheeh International' })
  .first()
  .waitFor({ timeout: 90_000 })
const allHits = await page.locator('.hit-card').count()
if (allHits < 20) throw new Error(`all translations: too few hits (${allHits})`)
ok('search-translation', `${transHitCount} hits, opens ayah with translation; all-translations: ${allHits} hits`)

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
await page.waitForFunction(
  () => {
    const t = document.querySelector('.note-card .note-ref')?.textContent ?? ''
    return t.includes('٢٥٥') && t.includes('البَقَرَةِ')
  },
  null,
  { timeout: 30_000 },
)
const bmRef = await page.locator('.note-card .note-ref').first().innerText()
if (!bmRef.includes('٢٥٥') || !bmRef.includes('البَقَرَةِ')) throw new Error(`bookmarks: unexpected reference "${bmRef}"`)
if ((await page.locator('.note-card .note-ayah').first().innerText()).trim().length < 20)
  throw new Error('bookmarks: missing ayah text')
ok('bookmarks', '1 bookmark card with ayah text')

// 7) صفحة حقوق المصادر
await page.goto(`${BASE}sources`, { waitUntil: 'domcontentloaded' })
await page.locator('.source-card').first().waitFor({ timeout: 30_000 })
const cards = await page.locator('.source-card').count()
if (cards !== 11) throw new Error(`sources: expected 11 cards, got ${cards}`)
const sourceLists = page.locator('.source-list')
const tafsirItems = await sourceLists.nth(0).locator('li').count()
if (tafsirItems !== 16) throw new Error(`sources: expected 16 tafsirs, got ${tafsirItems}`)
const transItems = await sourceLists.nth(1).locator('li').count()
if (transItems !== 9) throw new Error(`sources: expected 9 translations, got ${transItems}`)
const recitersText = await page.locator('.source-card').nth(4).innerText()
if (!recitersText.includes('ماهر المعيقلي') || !recitersText.includes('ياسر الدوسري'))
  throw new Error('sources: new reciters missing')
const rightsText = await page.locator('.source-card.rights-card').innerText()
if (
  !rightsText.includes('Tanzil.net') ||
  !rightsText.includes('Saheeh International') ||
  !rightsText.includes('Batoul Apps')
)
  throw new Error('sources: rights holders card missing')
const rightsFont = await page
  .locator('.rights-names')
  .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
if (!(rightsFont > 8 && rightsFont < 12)) throw new Error(`sources: rights font unexpected (${rightsFont}px)`)
const footerRights = await page.locator('footer .footer-rights').innerText()
if (!footerRights.includes('حقوق المصادر')) throw new Error('footer: rights link missing')
ok('sources', `${cards} sections, 16 tafsirs, 9 translations, 10 reciters, rights holders`)

// 8) الأذكار: التصنيفات الست وفئة «أذكار أخرى»
await page.goto(`${BASE}adhkar`, { waitUntil: 'domcontentloaded' })
const tabs = page.locator('.adhkar-tabs button')
await tabs.nth(5).waitFor({ timeout: 30_000 })
const tabCount = await tabs.count()
if (tabCount !== 6) throw new Error(`adhkar: expected 6 tabs, got ${tabCount}`)
await tabs.nth(5).click()
await page.locator('.dhikr-card').first().waitFor({ timeout: 30_000 })
const otherCards = await page.locator('.dhikr-card').count()
if (otherCards !== 28) throw new Error(`adhkar: expected 28 other adhkar, got ${otherCards}`)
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

// 10) أوقات الصلاة بالإحداثيات اليدوية (بلا خدمة الموقع)
await page.goto(`${BASE}prayer`, { waitUntil: 'domcontentloaded' })
const manualInputs = page.locator('.locate-card .manual-loc input')
await manualInputs.first().waitFor({ timeout: 30_000 })
await manualInputs.nth(0).fill('30.0444')
await manualInputs.nth(1).fill('31.2357')
await page.locator('.locate-card .manual-loc .btn').click()
await page.locator('.prayer-grid .prayer-cell').first().waitFor({ timeout: 30_000 })
if ((await page.locator('.prayer-grid .prayer-cell').count()) !== 6)
  throw new Error('prayer: expected 6 prayer times from manual coordinates')
const prayerStored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.prayer.v1') ?? '{}'))
if (Math.abs(prayerStored.lat - 30.0444) > 0.01 || Math.abs(prayerStored.lng - 31.2357) > 0.01)
  throw new Error(`prayer: manual coordinates not stored (${prayerStored.lat}, ${prayerStored.lng})`)
if (!(await page.locator('.settings-card .loc-text').first().innerText()).includes('موقعك'))
  throw new Error('prayer: saved location text missing')
ok('prayer', 'manual coordinates (30.0444, 31.2357) → 6 prayer times + qibla')

// 11) التخزين والنسخ الاحتياطي: الصفحة والتصدير
await page.goto(`${BASE}storage`, { waitUntil: 'domcontentloaded' })
await page.locator('.storage-card').first().waitFor({ timeout: 30_000 })
if ((await page.locator('.storage-card').count()) !== 3)
  throw new Error(`storage: expected 3 cards, got ${await page.locator('.storage-card').count()}`)
const storageTitle = await page.locator('.feature-head h2').innerText()
if (!storageTitle.includes('التخزين')) throw new Error(`storage: unexpected title "${storageTitle}"`)
const [backupDownload] = await Promise.all([
  page.waitForEvent('download', { timeout: 30_000 }),
  page.getByRole('button', { name: /تصدير نسخة احتياطية/ }).click(),
])
const backupName = backupDownload.suggestedFilename()
if (!/^quran-backup-\d{4}-\d{2}-\d{2}\.json$/.test(backupName))
  throw new Error(`storage: unexpected backup filename "${backupName}"`)
const backupPath = await backupDownload.path()
const backupJson = JSON.parse(await readFile(backupPath, 'utf8'))
if (backupJson.app !== 'quran-app' || backupJson.version !== 1) throw new Error('storage: invalid backup header')
if (!Array.isArray(backupJson.data?.['quran.bookmarks.v1']) || backupJson.data['quran.bookmarks.v1'].length !== 1)
  throw new Error('storage: backup missing seeded bookmark')
ok('storage', '3 cards + JSON backup export with user data')

// 12) قائمة اللغات: تسع لغات، والتبديل إلى الإندونيسية ثم الأوردية ثم الروسية ثم العودة للعربية
await page.locator('.lang-btn').click()
const langOptions = page.locator('.lang-pop [role="menuitemradio"]')
await langOptions.first().waitFor({ timeout: 15_000 })
const langCount = await langOptions.count()
if (langCount !== 9) throw new Error(`languages: expected 9 choices, got ${langCount}`)
await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'Bahasa Indonesia' }).click()
await page.waitForFunction(() => document.documentElement.lang === 'id', null, { timeout: 10_000 })
if ((await page.locator('.brand-title').innerText()).trim() !== 'Al-Quran Karim')
  throw new Error('languages: Indonesian brand text missing')
await page.locator('.lang-btn').click()
await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'اردو' }).click()
await page.waitForFunction(() => document.documentElement.lang === 'ur', null, { timeout: 10_000 })
if ((await page.locator('html').getAttribute('dir')) !== 'rtl') throw new Error('languages: Urdu should be RTL')
if ((await page.locator('.brand-title').innerText()).trim() !== 'قرآن کریم')
  throw new Error('languages: Urdu brand text missing')
await page.locator('.lang-btn').click()
await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'Русский' }).click()
await page.waitForFunction(() => document.documentElement.lang === 'ru', null, { timeout: 10_000 })
if ((await page.locator('html').getAttribute('dir')) !== 'ltr') throw new Error('languages: Russian should be LTR')
if ((await page.locator('.brand-title').innerText()).trim() !== 'Благородный Коран')
  throw new Error('languages: Russian brand text missing')
await page.locator('.lang-btn').click()
await page.locator('.lang-pop').getByRole('menuitemradio', { name: 'العربية' }).click()
await page.waitForFunction(() => document.documentElement.lang === 'ar', null, { timeout: 10_000 })
ok('languages', '9 UI languages; Indonesian + Urdu + Russian switch and return to Arabic')

await browser.close()
console.log(`\nlive smoke passed: ${results.length} checks on ${BASE}`)
