import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { Arrow } from '../../components/Icon'
import { I18nProvider } from '../../i18n/core'
import { useFocusMode } from '../focusMode'
import { applyTheme, currentTheme, setTheme, subscribeTheme, toggleTheme } from '../theme'

beforeEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.classList.remove('topbar-hidden')
})

afterEach(() => {
  setTheme('night')
  document.documentElement.classList.remove('topbar-hidden')
})

describe('theme store', () => {
  it('defaults to night and applies it to <html> and the theme-color meta', () => {
    const meta = document.createElement('meta')
    meta.name = 'theme-color'
    meta.content = '#050a14'
    document.head.appendChild(meta)

    expect(currentTheme()).toBe('night')
    applyTheme(currentTheme())
    expect(document.documentElement.dataset.theme).toBe('night')
    expect(meta.content).toBe('#050a14')

    setTheme('paper')
    expect(currentTheme()).toBe('paper')
    expect(document.documentElement.dataset.theme).toBe('paper')
    expect(meta.content).toBe('#f4ecd8')
    expect(JSON.parse(localStorage.getItem('quran.prefs.v1') ?? '{}').theme).toBe('paper')
    meta.remove()
  })

  it('toggles between paper and night, persists, and notifies subscribers', () => {
    const calls: string[] = []
    const unsubscribe = subscribeTheme(() => calls.push(currentTheme()))
    expect(toggleTheme()).toBe('paper')
    expect(toggleTheme()).toBe('night')
    expect(calls).toEqual(['paper', 'night'])
    expect(JSON.parse(localStorage.getItem('quran.prefs.v1') ?? '{}').theme).toBe('night')
    unsubscribe()
    toggleTheme()
    expect(calls).toEqual(['paper', 'night'])
  })
})

describe('direction-aware arrow', () => {
  const render = (dir: 'forward' | 'back', lang?: string) => {
    if (lang) localStorage.setItem('quran.lang.v1', lang)
    return renderToStaticMarkup(
      <I18nProvider>
        <Arrow dir={dir} />
      </I18nProvider>,
    )
  }

  it('points left for forward and right for back in RTL', () => {
    expect(render('forward')).toContain('M19 12H5')
    expect(render('back')).toContain('M5 12h14')
  })

  it('points right for forward and left for back in LTR', () => {
    localStorage.clear()
    expect(render('forward', 'en')).toContain('M5 12h14')
    localStorage.clear()
    expect(render('back', 'en')).toContain('M19 12H5')
  })
})

function FocusHarness({ paused = false }: { paused?: boolean }) {
  useFocusMode(paused)
  return null
}

describe('focus mode', () => {
  it('hides the reading header on scroll down and reveals it on scroll up', async () => {
    ;(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    let y = 0
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => y })
    const container = document.createElement('div')
    document.body.appendChild(container)
    const root = createRoot(container)
    await act(async () => {
      root.render(<FocusHarness />)
    })
    const scrollTo = async (next: number) => {
      y = next
      await act(async () => {
        window.dispatchEvent(new Event('scroll'))
      })
    }
    const html = document.documentElement

    await scrollTo(100)
    expect(html.classList.contains('topbar-hidden')).toBe(false)
    await scrollTo(220)
    expect(html.classList.contains('topbar-hidden')).toBe(true)
    await scrollTo(200)
    expect(html.classList.contains('topbar-hidden')).toBe(false)

    // paused (panel/dialog open) keeps the header visible and resets the state
    await scrollTo(400)
    expect(html.classList.contains('topbar-hidden')).toBe(true)
    await act(async () => {
      root.render(<FocusHarness paused />)
    })
    expect(html.classList.contains('topbar-hidden')).toBe(false)
    await scrollTo(600)
    expect(html.classList.contains('topbar-hidden')).toBe(false)

    await act(async () => {
      root.unmount()
    })
    expect(html.classList.contains('topbar-hidden')).toBe(false)
    container.remove()
  })
})
