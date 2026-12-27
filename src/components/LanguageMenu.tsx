import { useEffect, useRef, useState } from 'react'
import { useI18n } from '../i18n/core'
import { getLocale, LOCALES } from '../i18n/locales'

/** قائمة اختيار لغة الواجهة (بدل التبديل الدوري بالضغطات) */
export function LanguageMenu() {
  const { t, lang, setLang } = useI18n()
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const current = getLocale(lang)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="menu-wrap lang-wrap" ref={wrapRef}>
      <button
        className="btn ghost lang-btn"
        aria-label={t('app.langMenu')}
        title={t('app.langMenu')}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((o) => !o)}
      >
        <span aria-hidden="true">🌐</span>
        <span className="lang-label">{current.label}</span>
      </button>
      {open && (
        <div className="menu-pop lang-pop" role="menu" aria-label={t('app.langMenu')}>
          {LOCALES.map((l) => {
            const active = l.code === lang
            return (
              <button
                key={l.code}
                role="menuitemradio"
                aria-checked={active}
                lang={l.code}
                dir={l.dir}
                className={`btn ghost menu-item lang-option${active ? ' on' : ''}`}
                title={t('app.langSwitchTo', { lang: l.label })}
                onClick={() => {
                  setLang(l.code)
                  setOpen(false)
                }}
              >
                <span className="lang-name">{l.label}</span>
                {active && (
                  <span className="lang-check" aria-hidden="true">
                    ✓
                  </span>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
