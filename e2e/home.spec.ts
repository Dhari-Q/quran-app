import { expect, test } from '@playwright/test'

test.describe('home page', () => {
  test('lists all 114 surahs and filters them by text and length', async ({ page }) => {
    await page.goto('./')
    const cards = page.locator('.surah-card')
    await expect(cards).toHaveCount(114)
    // وصف ميدالية السورة لقارئ الشاشة مترجم، وسطر «لوجه الله» ظاهر في التذييل
    await expect(cards.first().locator('.ayah-mark')).toHaveAttribute('aria-label', 'سورة ١')
    await expect(page.locator('footer')).toContainText('لوجه الله')
    await expect(page.locator('footer')).toContainText('for the sake of Allah')

    const search = page.locator('.search-wrap input[type="search"]').first()
    await expect(page.locator('.search-field .search-icon')).toBeVisible()
    await expect(page.locator('.search-deep')).toBeVisible()
    const padStart = await search.evaluate((el) => parseFloat(getComputedStyle(el).paddingInlineStart))
    expect(padStart).toBeGreaterThanOrEqual(40)
    await search.fill('الكهف')
    await expect(cards).toHaveCount(1)
    await expect(cards.first()).toContainText('Al-Kahf')

    await search.fill('')
    await expect(cards).toHaveCount(114)

    await page.locator('.filter-bar .chip').nth(3).click()
    const shortCount = await cards.count()
    expect(shortCount).toBeGreaterThan(0)
    expect(shortCount).toBeLessThan(114)
  })

  test('☰ menu opens, closes on Escape, and navigates to rights', async ({ page }) => {
    await page.goto('./')
    const footerRights = page.locator('footer .footer-rights')
    await expect(footerRights).toHaveText('حقوق المصادر')
    await expect(footerRights).toHaveAttribute('href', /\/sources$/)

    const menuBtn = page.locator('.topbar .menu-btn')
    await menuBtn.click()
    const pop = page.locator('.topbar .menu-pop')
    await expect(pop).toBeVisible()
    await expect(pop.locator('.menu-sep.labeled')).toHaveCount(3)
    await expect(pop.locator('[aria-current="page"]')).toHaveCount(1)
    await expect(pop.locator('[aria-current="page"]')).toContainText('الفهرس')
    await expect(pop.locator('.menu-item .icon-svg').first()).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(pop).toHaveCount(0)

    await menuBtn.click()
    await pop.getByRole('link', { name: /حقوق/ }).click()
    await expect(page).toHaveURL(/\/sources$/)
    await expect(page.locator('.sources-page h2')).toContainText('حقوق المصادر')
  })

  test('picks UI languages from the language list and returns to Arabic, keeping Arabic surah names', async ({
    page,
  }) => {
    await page.goto('./')
    const langBtn = page.locator('.lang-btn')
    const choose = async (name: string) => {
      await langBtn.click()
      await page.locator('.lang-pop').getByRole('menuitemradio', { name }).click()
    }

    await langBtn.click()
    await expect(page.locator('.lang-pop').getByRole('menuitemradio')).toHaveCount(9)
    await page.keyboard.press('Escape')
    await expect(page.locator('.lang-pop')).toHaveCount(0)

    await choose('English')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('.hero h1')).toHaveText('The Noble Quran')
    await expect(page.locator('.surah-card .ayah-mark').first()).toHaveAttribute('aria-label', 'Surah 1')
    await expect(page.locator('footer')).toContainText('for the sake of Allah')
    await expect(page.locator('.dev-invite')).toContainText('for the sake of Allah')

    await choose('বাংলা')
    await expect(page.locator('html')).toHaveAttribute('lang', 'bn')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.hero h1')).toHaveText('আল-কুরআনুল কারীম')

    await choose('اردو')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ur')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('.hero h1')).toHaveText('قرآن کریم')

    await choose('Türkçe')
    await expect(page.locator('html')).toHaveAttribute('lang', 'tr')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.hero h1')).toHaveText("Kur'an-ı Kerim")

    await choose('Français')
    await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.hero h1')).toHaveText('Le Noble Coran')

    await choose('Español')
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.hero h1')).toHaveText('El Noble Corán')

    await choose('Русский')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ru')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.hero h1')).toHaveText('Благородный Коран')
    await expect(page.locator('.surah-card .ayah-mark').first()).toHaveAttribute('aria-label', 'Сура 1')

    await page.goto('surah/1')
    await expect(page.locator('.surah-banner h2')).toContainText('سُورَةُ')
    await expect(page.locator('.ayah-trans')).toHaveCount(0)

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')

    await choose('Bahasa Indonesia')
    await expect(page.locator('html')).toHaveAttribute('lang', 'id')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.surah-banner h2')).toContainText('سُورَةُ')
    await expect(page.locator('.topbar')).toHaveCount(0)
    await page.goto('./')
    await expect(page.locator('.brand-title')).toHaveText('Al-Quran Karim')
    await page.goto('surah/1')
    await expect(page.locator('.surah-banner h2')).toContainText('سُورَةُ')

    await choose('العربية')
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar')
    await expect(page.locator('.surah-banner h2')).toContainText('سُورَةُ')
  })

  test('toggles between night and paper reading themes and persists the choice', async ({ page }) => {
    await page.goto('./')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
    await page.locator('.topbar .menu-btn').click()
    await page.locator('.topbar .menu-pop').getByRole('button', { name: 'المظهر الورقي' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#f4ecd8')
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.prefs.v1') ?? '{}'))
    expect(stored.theme).toBe('paper')

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'paper')
    await page.locator('.topbar .menu-btn').click()
    await page.locator('.topbar .menu-pop').getByRole('button', { name: 'المظهر الليلي' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'night')
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#050a14')
  })

  test('highlights the last-read surah and bookmarked surahs on the index', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('quran.last.v1', JSON.stringify({ surah: 2, ayah: 255 }))
      localStorage.setItem('quran.bookmarks.v1', JSON.stringify([{ surah: 18, ayah: 10, ts: 1 }]))
    })
    await page.goto('./')
    await expect(page.locator('.surah-card')).toHaveCount(114)

    const baqara = page.locator('.surah-card').nth(1)
    await expect(baqara).toHaveClass(/has-last-read/)
    await expect(baqara.locator('.surah-marker')).toHaveCount(1)
    await expect(baqara.locator('.surah-badge.last-read')).toContainText('آخر قراءة')

    const kahf = page.locator('.surah-card').nth(17)
    await expect(kahf).toHaveClass(/is-bookmarked/)
    await expect(kahf.locator('.surah-badge.bookmarked')).toContainText('محفوظة')
  })
})
