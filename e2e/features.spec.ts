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
