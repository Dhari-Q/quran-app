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
    expect(await page.locator('.dhikr-card').count()).toBeGreaterThanOrEqual(15)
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
