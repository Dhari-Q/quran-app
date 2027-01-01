import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test.describe('wird page', () => {
  test('starts a khatma plan and shows progress', async ({ page }) => {
    await page.goto('wird')
    await expect(page.locator('.today-card .big-num')).toContainText('/')
    await expect(page.locator('.plan-card .muted')).toBeVisible()

    await page.locator('.plan-settings .chip').nth(2).click() // 60-day plan
    await page.locator('.plan-settings .btn.gold').click()

    const planCard = page.locator('.plan-card')
    await expect(planCard).toContainText('يوم')
    await expect(planCard).toContainText('٦٠')
    await expect(planCard.locator('.cta-row a.btn.gold')).toHaveAttribute('href', /\/page\/1$/)
  })
})

test.describe('adhkar page', () => {
  test('tabs between categories and counts dhikr taps', async ({ page }) => {
    await page.goto('adhkar')
    const tabs = page.locator('.adhkar-tabs button')
    await expect(tabs).toHaveCount(6)
    await expect(page.locator('.dhikr-card').first()).toBeVisible()

    await tabs.nth(3).click() // sleep category
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
    const first = page.locator('.dhikr-card').first()
    await expect(first).not.toHaveClass(/done/)
    await first.click()
    await expect(first).toHaveClass(/done/)

    await page.reload()
    await page.locator('.adhkar-tabs button').nth(3).click()
    await expect(page.locator('.dhikr-card').first()).toHaveClass(/done/)

    await page.locator('.adhkar-tabs button').nth(5).click() // other adhkar
    await expect(page.locator('.dhikr-card').first()).toBeVisible()
    await expect(page.locator('.dhikr-card')).toHaveCount(28)
  })
})

test.describe('ayah image card', () => {
  test('downloads a 1080×1350 card including the active translation', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('quran.prefs.v1', JSON.stringify({ translation: 'ru-kuliev' }))
    })
    await page.goto('surah/1?a=1&tafsir=1')
    const trans = page.locator('.ayah.active .ayah-trans')
    await expect(trans).toBeVisible()
    await expect(trans).toContainText('Во имя Аллаха')

    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 30_000 }),
      page.locator('.tafsir-actions').getByRole('button', { name: 'صورة', exact: true }).click(),
    ])
    expect(download.suggestedFilename()).toBe('ayah-1-1.png')
    const path = await download.path()
    const png = await readFile(path)
    expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
    expect(png.readUInt32BE(16)).toBe(1080)
    expect(png.readUInt32BE(20)).toBe(1350)
  })
})

test.describe('bookmarks page', () => {
  test('saves a bookmark from the reader and manages it on the bookmarks page', async ({ page }) => {
    await page.goto('surah/2?a=255')
    await expect(page.locator('.ayah.active')).toHaveCount(1)

    await page.locator('.reader-head .menu-btn').click()
    await page.locator('.reader-head .menu-pop').getByRole('button', { name: /علامة/ }).click()

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.bookmarks.v1') ?? '[]'))
    expect(stored[0]).toMatchObject({ surah: 2, ayah: 255 })

    await page.locator('.reader-head .reader-back').click()
    await expect(page).toHaveURL(/\/quran-app\/?$/)
    await page.locator('.topbar .menu-btn').click()
    await page
      .locator('.topbar .menu-pop')
      .getByRole('link', { name: /العلامات المرجعية/ })
      .click()
    await expect(page).toHaveURL(/\/bookmarks$/)

    const cards = page.locator('.note-card')
    await expect(cards).toHaveCount(1)
    await expect(cards.first().locator('.note-ref')).toContainText('سُورَةُ البَقَرَةِ')
    await expect(cards.first().locator('.note-ref')).toContainText('٢٥٥')
    await expect(cards.first().locator('.note-ayah')).not.toBeEmpty()
    await expect(cards.first().getByRole('link', { name: 'فتح الآية' })).toHaveAttribute('href', /\/surah\/2\?a=255$/)

    const search = page.locator('.notes-search input')
    await search.fill('الفاتحة')
    await expect(page.locator('.empty-card')).toBeVisible()
    await expect(cards).toHaveCount(0)

    await search.fill('البقرة')
    await expect(cards).toHaveCount(1)

    await cards.first().getByRole('button', { name: 'حذف' }).click()
    await expect(cards).toHaveCount(0)
    await expect(page.locator('.empty-card')).toContainText('لا توجد علامات')
    const after = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.bookmarks.v1') ?? '[]'))
    expect(after).toEqual([])
  })

  test('caps bookmarks at 30 and notifies when the oldest is dropped', async ({ page }) => {
    await page.goto('./')
    await page.evaluate(() => {
      // الأحدث أولاً والأقدم آخراً (كما يخزّنها التطبيق)
      const list = Array.from({ length: 30 }, (_, i) => ({ surah: 2, ayah: 30 - i, ts: 1000 + i }))
      localStorage.setItem('quran.bookmarks.v1', JSON.stringify(list))
    })
    await page.goto('surah/2?a=255')
    await expect(page.locator('.ayah.active')).toHaveCount(1)

    await page.locator('.reader-head .menu-btn').click()
    await page.locator('.reader-head .menu-pop').getByRole('button', { name: /علامة/ }).click()
    await expect(page.locator('.toast')).toContainText('بلغت الحد الأقصى')

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.bookmarks.v1') ?? '[]'))
    expect(stored).toHaveLength(30)
    expect(stored[0]).toMatchObject({ surah: 2, ayah: 255 })
    const ayahs = stored.map((b: { surah: number; ayah: number }) => b.ayah)
    expect(ayahs).not.toContain(1)
    expect(ayahs).toContain(30)
    expect(ayahs).toContain(29)
  })
})

test.describe('juz index', () => {
  test('lists 30 juz and opens the start page of a juz', async ({ page }) => {
    await page.goto('juz')
    const cards = page.locator('.juz-card')
    await expect(cards).toHaveCount(30)
    await expect(cards.first()).toContainText('الجزء ١')

    const href = await cards.nth(29).getAttribute('href')
    expect(href).toMatch(/\/page\/582$/)

    await cards.nth(29).click()
    await expect(page).toHaveURL(/\/page\/582$/)
    await expect(page.locator('.page-foot .side').first()).toContainText('الجزء ٣٠')

    await page.locator('.reader-head .menu-btn').click()
    await expect(page.locator('.reader-head .menu-pop').getByRole('link', { name: /فهرس الأجزاء/ })).toBeVisible()
  })
})

test.describe('prayer page', () => {
  test.use({ geolocation: { latitude: 21.4225, longitude: 39.8262 }, permissions: ['geolocation'] })

  test('computes prayer times and qibla from geolocation locally', async ({ page }) => {
    await page.goto('prayer')
    await expect(page.locator('.feature-head h2')).toContainText('أوقات الصلاة والقبلة')
    const locateBtn = page.locator('.locate-card .btn.gold')
    await locateBtn.click()

    await expect(page.locator('.prayer-grid .prayer-cell')).toHaveCount(6)
    await expect(page.locator('.next-card')).toContainText('الصلاة القادمة')
    await expect(page.locator('.qibla-card')).toBeVisible()
    await expect(page.locator('.qibla-card')).toContainText('اتجاه القبلة')
    await expect(page.locator('.locate-card')).toHaveCount(0)
    await expect(page.locator('.settings-card .loc-text').first()).toContainText('موقعك')

    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.prayer.v1') ?? '{}'))
    expect(stored.lat).toBeCloseTo(21.4225, 2)
    expect(stored.lng).toBeCloseTo(39.8262, 2)
  })

  test('accepts manually entered coordinates and rejects invalid input', async ({ page }) => {
    await page.goto('prayer')
    const card = page.locator('.locate-card')
    await expect(card.locator('.manual-loc h3')).toContainText('الإحداثيات يدوياً')
    const inputs = card.locator('.manual-loc input')
    await expect(inputs).toHaveCount(2)

    await inputs.nth(0).fill('200')
    await inputs.nth(1).fill('31.2357')
    await card.locator('.manual-loc .btn').click()
    await expect(card.locator('.manual-loc .form-err')).toContainText('إحداثيات غير صحيحة')
    await expect(page.locator('.prayer-grid')).toHaveCount(0)

    await inputs.nth(0).fill('٣٠٫٠٤٤٤')
    await inputs.nth(1).fill('٣١٫٢٣٥٧')
    await card.locator('.manual-loc .btn').click()

    await expect(page.locator('.prayer-grid .prayer-cell')).toHaveCount(6)
    await expect(page.locator('.locate-card')).toHaveCount(0)
    await expect(page.locator('.settings-card .loc-text').first()).toContainText('موقعك')
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.prayer.v1') ?? '{}'))
    expect(stored.lat).toBeCloseTo(30.0444, 2)
    expect(stored.lng).toBeCloseTo(31.2357, 2)

    // changing location returns to the locate card with both options
    await page.locator('.settings-card').getByRole('button', { name: 'تغيير الموقع' }).click()
    await expect(page.locator('.locate-card .btn.gold')).toBeVisible()
    await expect(page.locator('.locate-card .manual-loc')).toBeVisible()
  })
})

test.describe('storage page', () => {
  const audioUrl = (n: number) => `https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/${n}.mp3`

  test('lists cached audio downloads, deletes one and clears all', async ({ page }) => {
    await page.goto('storage')
    await expect(page.locator('.feature-head h2')).toContainText('التخزين والنسخ الاحتياطي')
    await expect(page.locator('.storage-card')).toHaveCount(3)
    await expect(page.locator('.storage-card').first().locator('.storage-note')).toBeVisible()

    await page.evaluate(
      async (urls) => {
        const cache = await caches.open('quran-audio-v1')
        await cache.put(urls[0], new Response(new Uint8Array(2048), { headers: { 'content-length': '2048' } }))
        await cache.put(urls[1], new Response(new Uint8Array(4096), { headers: { 'content-length': '4096' } }))
      },
      [audioUrl(1), audioUrl(2)],
    )

    await page.getByRole('button', { name: /تحديث/ }).click()
    const rows = page.locator('.dl-row')
    await expect(rows).toHaveCount(2)
    await expect(page.locator('.dl-summary .loc-text')).toContainText('٢')
    await expect(page.locator('.dl-summary .loc-text')).toContainText('KB')
    await expect(rows.first()).toContainText('مشاري العفاسي — 1.mp3')
    await expect(rows.first()).toContainText('2.00 KB')
    await expect(rows.nth(1)).toContainText('مشاري العفاسي — 2.mp3')
    await expect(rows.nth(1)).toContainText('4.00 KB')

    await rows.first().locator('.dl-del').click()
    await expect(page.locator('.toast')).toContainText('حُذف التنزيل')
    await expect(rows).toHaveCount(1)
    const remaining = await page.evaluate(async () => {
      const cache = await caches.open('quran-audio-v1')
      return (await cache.keys()).map((r) => r.url)
    })
    expect(remaining).toEqual([audioUrl(2)])

    await page.getByRole('button', { name: 'حذف كل التنزيلات' }).click()
    await expect(page.locator('.toast')).toContainText('حُذفت كل التنزيلات الصوتية')
    await expect(page.locator('.dl-row')).toHaveCount(0)
    await expect(page.locator('.storage-card').first().locator('.storage-note')).toBeVisible()
    const left = await page.evaluate(async () => {
      const cache = await caches.open('quran-audio-v1')
      return (await cache.keys()).length
    })
    expect(left).toBe(0)
  })

  test('exports and imports a JSON backup from the menu-reached page', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('.surah-card')).toHaveCount(114)
    await page.evaluate(() => {
      localStorage.setItem('quran.bookmarks.v1', JSON.stringify([{ surah: 2, ayah: 255, ts: 1700000000000 }]))
      localStorage.setItem(
        'quran.notes.v1',
        JSON.stringify([{ surah: 1, ayah: 1, text: 'ملاحظة للنسخة الاحتياطية', ts: 1700000000001 }]),
      )
      localStorage.setItem('quran.prefs.v1', JSON.stringify({ fontSize: 2.5, translation: 'en-sahih' }))
      localStorage.setItem('quran.lang.v1', 'ar')
    })

    await page.locator('.topbar .menu-btn').click()
    await page
      .locator('.topbar .menu-pop')
      .getByRole('link', { name: /التخزين والنسخ الاحتياطي/ })
      .click()
    await expect(page).toHaveURL(/\/storage$/)

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /تصدير نسخة احتياطية/ }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/^quran-backup-\d{4}-\d{2}-\d{2}\.json$/)
    await expect(page.locator('.toast')).toContainText('نُزّلت النسخة الاحتياطية')
    const filePath = await download.path()
    expect(filePath).toBeTruthy()
    const exported = JSON.parse(await readFile(filePath!, 'utf8')) as {
      app: string
      version: number
      data: Record<string, unknown>
    }
    expect(exported.app).toBe('quran-app')
    expect(exported.version).toBe(1)
    expect(exported.data['quran.bookmarks.v1']).toEqual([{ surah: 2, ayah: 255, ts: 1700000000000 }])
    expect(exported.data['quran.notes.v1']).toEqual([
      { surah: 1, ayah: 1, text: 'ملاحظة للنسخة الاحتياطية', ts: 1700000000001 },
    ])
    expect(exported.data['quran.lang.v1']).toBeUndefined()

    // import into a clean storage (language is never overwritten by a backup)
    await page.evaluate(() => {
      localStorage.removeItem('quran.bookmarks.v1')
      localStorage.removeItem('quran.notes.v1')
      localStorage.removeItem('quran.prefs.v1')
      localStorage.setItem('quran.lang.v1', 'fr')
    })
    const payload = {
      app: 'quran-app',
      version: 1,
      exportedAt: '2026-12-29T10:00:00.000Z',
      data: {
        'quran.bookmarks.v1': [{ surah: 36, ayah: 1, ts: 123 }],
        'quran.notes.v1': [{ surah: 2, ayah: 7, text: 'ملاحظة مستوردة', ts: 456 }],
        'quran.prefs.v1': { fontSize: 2.25, translation: 'fr-hamidullah' },
        'quran.prayer.v1': { method: 'Egyptian', lat: 30.0444, lng: 31.2357, notify: true },
      },
    }
    const input = page.locator('input[type="file"]')
    await input.setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(payload)),
    })
    await expect(page.locator('.toast')).toContainText('استُعيدت النسخة الاحتياطية بنجاح')
    const restored = await page.evaluate(() => ({
      bookmarks: JSON.parse(localStorage.getItem('quran.bookmarks.v1') ?? '[]'),
      notes: JSON.parse(localStorage.getItem('quran.notes.v1') ?? '[]'),
      prefs: JSON.parse(localStorage.getItem('quran.prefs.v1') ?? '{}'),
      prayer: JSON.parse(localStorage.getItem('quran.prayer.v1') ?? '{}'),
      lang: localStorage.getItem('quran.lang.v1'),
    }))
    expect(restored.bookmarks).toEqual([{ surah: 36, ayah: 1, ts: 123 }])
    expect(restored.notes).toEqual([{ surah: 2, ayah: 7, text: 'ملاحظة مستوردة', ts: 456 }])
    expect(restored.prefs).toMatchObject({ fontSize: 2.25, translation: 'fr-hamidullah' })
    expect(restored.prayer).toMatchObject({ method: 'Egyptian', notify: true })
    expect(restored.lang).toBe('fr')

    // invalid file shows an error toast and leaves data untouched
    await input.setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"app":"other","version":1,"data":{}}'),
    })
    await expect(page.locator('.toast')).toContainText('الملف ليس نسخة احتياطية صالحة')
    const afterBad = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.bookmarks.v1') ?? '[]'))
    expect(afterBad).toEqual([{ surah: 36, ayah: 1, ts: 123 }])

    await input.setInputFiles({
      name: 'empty.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"app":"quran-app","version":1,"data":{}}'),
    })
    await expect(page.locator('.toast')).toContainText('الملف لا يحتوي على بيانات قابلة للاستيراد')
  })
})

test.describe('mushaf page view', () => {
  test('shows a page with ayahs and logs wird reading', async ({ page }) => {
    await page.goto('page/1')
    await expect(page.locator('.page-sheet')).toBeVisible()
    await expect(page.locator('.page-text')).not.toBeEmpty()
    await expect(page.locator('.page-foot .num')).toContainText('١')

    await page.locator('.page-nav .btn.gold').click()
    await expect(page).toHaveURL(/\/page\/2$/)
    await expect(page.locator('.page-foot .num')).toContainText('٢')

    const wird = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.wird.v1') ?? '{}'))
    const today = Object.values(wird.pages ?? {}).flat()
    expect(today).toContain(1)
    expect(today).toContain(2)
  })
})
