import { expect, test } from '@playwright/test'

test.describe('surah reader', () => {
  test('shows ayahs, opens the tafsir panel, and loads Qurtubi per surah', async ({ page }) => {
    await page.goto('surah/1')
    await expect(page.locator('.ayah')).toHaveCount(7)

    await page.locator('.ayah[data-ayah="1"]').click()
    const panel = page.locator('.tafsir-panel')
    await expect(panel).toHaveClass(/open/)
    await expect(panel.locator('.tafsir-text')).not.toBeEmpty()

    const picker = panel.locator('.tafsir-picker').first()
    await expect(picker.locator('optgroup')).toHaveCount(2)
    await expect(picker.locator('option')).toHaveCount(16)

    await picker.selectOption('qurtubi')
    await expect(picker).toHaveValue('qurtubi')
    await expect(panel.locator('.tafsir-text')).toContainText('اثنتا عشرة مسألة', { timeout: 30_000 })
    await expect(panel.locator('.tafsir-text')).toHaveAttribute('dir', 'rtl')

    // translated tafsir: LTR English text, complete and attributed
    await picker.selectOption('mukhtasar-en')
    await expect(panel.locator('.tafsir-text')).toHaveAttribute('dir', 'ltr', { timeout: 30_000 })
    await expect(panel.locator('.tafsir-text')).toHaveAttribute('lang', 'en')
    await expect(panel.locator('.tafsir-text')).toContainText('I begin by calling on Allah')

    // compare: translated tafsir alongside Urdu As-Saadi (RTL)
    const cmp = panel.locator('.cmp-toggle')
    await cmp.click()
    const second = panel.locator('.cmp-second .tafsir-picker')
    await expect(second).toBeVisible()
    await second.selectOption('saadi-ur')
    await expect(panel.locator('.cmp-grid .cmp-col')).toHaveCount(2)
    await expect(panel.locator('.cmp-col').nth(1).locator('.tafsir-text')).toContainText('اللہ کے نام سے', {
      timeout: 30_000,
    })
    await expect(panel.locator('.cmp-col').nth(1).locator('.tafsir-text')).toHaveAttribute('dir', 'rtl')

    await cmp.click()
    await panel.locator('.tafsir-close').click()
    await expect(panel).not.toHaveClass(/open/)

    // prefs remembers the chosen tafsir
    const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('quran.prefs.v1') ?? '{}'))
    expect(stored.tafsir).toBe('mukhtasar-en')
  })

  test('deep link with ?a=2&tafsir=1 selects the ayah, opens tafsir and collapses long ayah text', async ({ page }) => {
    await page.goto('surah/2?a=255&tafsir=1')
    await expect(page.locator('.ayah[data-ayah="255"]')).toHaveClass(/active/)
    const panel = page.locator('.tafsir-panel')
    await expect(panel).toHaveClass(/open/)
    const ref = panel.locator('.tafsir-ayah-ref')
    await expect(ref).toContainText('٢٥٥')
    await expect(ref).toHaveClass(/has-toggle/)
    await expect(ref).not.toHaveClass(/expanded/)
    const toggle = ref.locator('.tafsir-ayah-toggle')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await toggle.click()
    await expect(ref).toHaveClass(/expanded/)
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(panel.locator('.tafsir-text')).not.toBeEmpty({ timeout: 30_000 })

    // ayah actions live inside the tafsir panel, not in a separate page row
    const actions = panel.locator('.tafsir-actions')
    await expect(actions.locator('button')).toHaveCount(6)
    await expect(page.locator('.sel-actions')).toHaveCount(1)

    // moving to another ayah collapses the reference again
    await panel.locator('.tafsir-foot .btn').nth(1).click()
    await expect(ref).toContainText('٢٥٦')
    await expect(ref).not.toHaveClass(/expanded/)
  })

  test('reading header is contextual with progress, juz and surah navigation; focus mode hides it on scroll down', async ({
    page,
  }) => {
    await page.goto('surah/2?a=255')
    await expect(page.locator('.topbar')).toHaveCount(0)
    const head = page.locator('.reader-head')
    await expect(head).toBeVisible()
    await expect(head.locator('.reader-title')).toContainText('البَقَرَةِ')
    await expect(head.locator('.reader-juz')).toContainText('الجزء')
    await expect(page.locator('.read-progress')).toHaveAttribute('aria-valuenow', '89')
    const navLinks = head.locator('.reader-surah-nav a')
    await expect(navLinks).toHaveCount(2)
    await expect(navLinks.first()).toHaveAttribute('href', /\/surah\/1$/)
    await expect(navLinks.nth(1)).toHaveAttribute('href', /\/surah\/3$/)

    // LTR direction flips the header arrows
    await page.evaluate(() => localStorage.setItem('quran.lang.v1', 'en'))
    await page.goto('surah/2')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(head.locator('.reader-surah-nav .dir-arrow path').first()).toHaveAttribute('d', 'M19 12H5')
    await expect(head.locator('.reader-surah-nav .dir-arrow path').nth(2)).toHaveAttribute('d', 'M5 12h14')
    await expect(page.locator('.topbar')).toHaveCount(0)

    // focus mode: scrolling down hides the header, scrolling up brings it back
    await page.evaluate(() => window.scrollTo(0, 900))
    await expect(page.locator('html')).toHaveClass(/topbar-hidden/)
    await page.evaluate(() => window.scrollTo(0, 300))
    await expect(page.locator('html')).not.toHaveClass(/topbar-hidden/)
  })

  test('tafsir panel arrow keys follow UI direction (RTL and LTR)', async ({ page }) => {
    await page.goto('surah/1?a=2&tafsir=1')
    const panel = page.locator('.tafsir-panel')
    await expect(panel).toHaveClass(/open/)
    const ref = panel.locator('.tafsir-ayah-ref')
    await expect(ref).toContainText('الآية ٢')

    // RTL: left arrow advances to the next ayah, right arrow goes back
    await page.keyboard.press('ArrowLeft')
    await expect(ref).toContainText('الآية ٣')
    await expect(page.locator('.ayah[data-ayah="3"]')).toHaveClass(/active/)
    await page.keyboard.press('ArrowRight')
    await expect(ref).toContainText('الآية ٢')

    // LTR: right arrow advances, left arrow goes back
    await page.evaluate(() => localStorage.setItem('quran.lang.v1', 'en'))
    await page.goto('surah/1?a=2&tafsir=1')
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
    await expect(panel).toHaveClass(/open/)
    await expect(ref).toContainText('ayah 2')
    await page.keyboard.press('ArrowRight')
    await expect(ref).toContainText('ayah 3')
    await page.keyboard.press('ArrowLeft')
    await expect(ref).toContainText('ayah 2')
  })

  test('shows, persists and disables a translation of the meanings', async ({ page }) => {
    await page.goto('surah/1')
    await expect(page.locator('.ayah')).toHaveCount(7)
    await expect(page.locator('.ayah-trans')).toHaveCount(0)

    const menu = page.locator('.reader-head .menu-btn')
    await menu.click()
    await page.locator('.reader-head .menu-field select').selectOption('en-sahih')

    const trans = page.locator('.ayah-trans')
    await expect(trans).toHaveCount(7)
    await expect(trans.first()).toContainText('In the name of Allah')
    await expect(trans.first()).toHaveAttribute('dir', 'ltr')
    await expect(page.locator('.mushaf')).toHaveClass(/translating/)

    await page.reload()
    await expect(page.locator('.ayah-trans')).toHaveCount(7)
    await expect(page.locator('.ayah-trans').first()).toContainText('In the name of Allah')

    await menu.click()
    await page.locator('.reader-head .menu-field select').selectOption('')
    await expect(page.locator('.ayah-trans')).toHaveCount(0)
  })

  test('hide-words mode cycles through light, heavy, all and off', async ({ page }) => {
    await page.goto('surah/112')
    await expect(page.locator('.ayah')).toHaveCount(4)

    const menu = page.locator('.reader-head .menu-btn')
    const hideBtn = () => page.locator('.reader-head .menu-pop button[title^="إخفاء كلمات"]')
    await menu.click()
    await expect(hideBtn()).toContainText('متوقف')
    await hideBtn().click()
    await expect(hideBtn()).toContainText('خفيف')
    await expect(page.locator('.kw.wh').first()).toBeVisible()

    await hideBtn().click()
    await expect(hideBtn()).toContainText('كثيف')
    await hideBtn().click()
    await expect(hideBtn()).toContainText('كل الكلمات')
    await page.keyboard.press('Escape')

    const hiddenWords = page.locator('.kw.wh')
    const totalHidden = await hiddenWords.count()
    expect(totalHidden).toBeGreaterThan(10)
    const target = hiddenWords.first()
    const label = await target.getAttribute('aria-label')
    expect(label).toBeTruthy()
    await target.click()
    await expect(page.locator('.kw.wh')).toHaveCount(totalHidden - 1)

    await menu.click()
    await hideBtn().click()
    await expect(hideBtn()).toContainText('متوقف')
    await page.keyboard.press('Escape')
    await expect(page.locator('.kw.wh')).toHaveCount(0)
  })

  test('adds a note to an ayah and finds it on the notes page with search', async ({ page }) => {
    await page.goto('surah/112?a=1&tafsir=1')
    await expect(page.locator('.ayah[data-ayah="1"]')).toHaveClass(/active/)
    const addNote = page.locator('button[title^="ملاحظة على الآية"]')
    await addNote.click()
    const dialog = page.getByRole('dialog')
    await dialog.locator('textarea').fill('سر الله أحد — ملاحظة اختبار')
    await dialog.locator('.btn.gold').click()
    await expect(dialog).toHaveCount(0)

    await page.goto('notes')
    await expect(page.locator('.note-card')).toHaveCount(1)
    await expect(page.locator('.note-card')).toContainText('ملاحظة اختبار')

    await page.evaluate(() => {
      const notes = JSON.parse(localStorage.getItem('quran.notes.v1') ?? '[]')
      notes.push({ surah: 2, ayah: 255, text: 'آية الكرسي — كنز', ts: Date.now() + 1 })
      localStorage.setItem('quran.notes.v1', JSON.stringify(notes))
    })
    await page.reload()
    await expect(page.locator('.note-card')).toHaveCount(2)

    const search = page.locator('.notes-search input')
    await search.fill('الكرسي')
    await expect(page.locator('.note-card')).toHaveCount(1)
    await expect(page.locator('.note-card')).toContainText('آية الكرسي')
    await expect(page.locator('.notes-bar')).toContainText('١')

    await search.fill('لا شيء يطابق هذا')
    await expect(page.locator('.note-card')).toHaveCount(0)
    await expect(page.locator('.empty-card')).toBeVisible()
  })
})
