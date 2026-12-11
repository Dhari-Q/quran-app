import { useEffect, useState } from 'react'
import type { Surah, TafsirDef } from '../types'
import { loadTafsir } from '../lib/data'
import { ar, isSajdah } from '../lib/format'

export const TAFSIRS: TafsirDef[] = [
  { slug: 'ibnkathir', name: 'ابن كثير', full: 'تفسير ابن كثير', author: 'إسماعيل بن عمر بن كثير' },
  { slug: 'saadi', name: 'السعدي', full: 'تيسير الكريم الرحمن', author: 'عبد الرحمن بن ناصر السعدي' },
  { slug: 'muyassar', name: 'الميسر', full: 'التفسير الميسر', author: 'مجمع الملك فهد' },
  { slug: 'jalalayn', name: 'الجلاليين', full: 'تفسير الجلالين', author: 'المحلي والسيوطي' },
  { slug: 'baghawi', name: 'البغوي', full: 'معالم التنزيل', author: 'البغوي' },
  { slug: 'waseet', name: 'الوسيط', full: 'التفسير الوسيط', author: 'وهبة الزحيلي' },
]

interface Props {
  open: boolean
  surah: Surah | null
  ayahN: number | null
  slug: string
  onSlugChange: (slug: string) => void
  onClose: () => void
  onNavigate: (delta: number) => void
}

export function TafsirPanel({ open, surah, ayahN, slug, onSlugChange, onClose, onNavigate }: Props) {
  const [text, setText] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [compare, setCompare] = useState(false)
  const [slug2, setSlug2] = useState('muyassar')
  const [text2, setText2] = useState<string>('')
  // تطبيع: أي slug غير موجود في القائمة (مثل إعداد قديم محفوظ) → أول تفسير
  const effSlug = TAFSIRS.some((t) => t.slug === slug) ? slug : TAFSIRS[0].slug
  const def = TAFSIRS.find((t) => t.slug === effSlug) ?? TAFSIRS[0]
  // منع اختيار التفسير نفسه في العمود الثاني
  const effSlug2 = slug2 === effSlug ? (TAFSIRS.find((t) => t.slug !== effSlug)?.slug ?? effSlug) : slug2
  const def2 = TAFSIRS.find((t) => t.slug === effSlug2) ?? TAFSIRS[1]

  useEffect(() => {
    if (!open || !surah || !ayahN) {
      setText('')
      setText2('')
      return
    }
    let alive = true
    setLoading(true)
    setError('')
    loadTafsir(effSlug)
      .then((data) => {
        if (!alive) return
        const entry = data[String(surah.number)]?.[ayahN - 1]
        setText(entry || 'لا يوجد تفسير لهذه الآية في هذا المجموعة.')
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [open, surah, ayahN, effSlug])

  // التفسير الثاني (المقارنة)
  useEffect(() => {
    if (!compare || !open || !surah || !ayahN) {
      setText2('')
      return
    }
    let alive = true
    loadTafsir(effSlug2)
      .then((data) => {
        if (!alive) return
        const entry = data[String(surah.number)]?.[ayahN - 1]
        setText2(entry || 'لا يوجد تفسير لهذه الآية في هذا المجموعة.')
      })
      .catch((e) => alive && setText2(`تعذّر تحميل التفسير: ${e.message}`))
    return () => {
      alive = false
    }
  }, [compare, open, surah, ayahN, effSlug2])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!open) return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft') onNavigate(1)
      if (e.key === 'ArrowRight') onNavigate(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, onNavigate])

  const ayahText =
    surah && ayahN ? surah.ayahs[ayahN - 1]?.text ?? '' : ''

  return (
    <>
      <div className={`scrim ${open ? 'on' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`tafsir-panel ${open ? 'open' : ''} ${compare ? 'cmp' : ''}`} aria-hidden={!open}>
        <div className="tafsir-head">
          <div className="row">
            <h3>التفسير</h3>
            <button className="tafsir-close" onClick={onClose} aria-label="إغلاق">
              ✕
            </button>
          </div>
          <div className="tafsir-select" role="tablist" aria-label="اختيار التفسير">
            {TAFSIRS.map((t) => (
              <button
                key={t.slug}
                role="tab"
                aria-selected={t.slug === slug}
                className={t.slug === slug ? 'on' : ''}
                onClick={() => onSlugChange(t.slug)}
              >
                {t.name}
              </button>
            ))}
            <button
              className={`cmp-toggle ${compare ? 'on' : ''}`}
              aria-pressed={compare}
              title="مقارنة تفسيرين جنباً إلى جنب"
              onClick={() => setCompare((c) => !c)}
            >
              ⚖️ مقارنة
            </button>
          </div>
          {compare && (
            <div className="tafsir-select cmp-second" aria-label="اختيار التفسير الثاني">
              <span className="cmp-label">مع</span>
              {TAFSIRS.filter((t) => t.slug !== slug).map((t) => (
                <button
                  key={t.slug}
                  aria-selected={t.slug === effSlug2}
                  className={t.slug === effSlug2 ? 'on' : ''}
                  onClick={() => setSlug2(t.slug)}
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}
          {surah && ayahN && (
            <div className="tafsir-ayah-ref">
              ﴿ {ayahText} ﴾
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 6, fontFamily: 'Plex Arabic' }}>
                {surah.name} — الآية {ar(ayahN)}
                {isSajdah(surah.number, ayahN) ? ' · آية سجدة' : ''}
              </div>
            </div>
          )}
        </div>

        <div className="tafsir-body">
          {!surah || !ayahN ? (
            <div className="loading">اختر آية من المصحف لعرض تفسيرها</div>
          ) : loading ? (
            <div className="loading">
              <div className="spinner" />
              جارٍ تحميل {def.full}…
            </div>
          ) : error ? (
            <div className="empty">{error}</div>
          ) : compare ? (
            <div className="cmp-grid">
              <section className="cmp-col">
                <div className="cmp-head">{def.full}</div>
                <p className="tafsir-text">{text}</p>
              </section>
              <section className="cmp-col">
                <div className="cmp-head">{def2.full}</div>
                <p className="tafsir-text">{text2 || <span className="loading">جارٍ تحميل…</span>}</p>
              </section>
            </div>
          ) : (
            <>
              <div style={{ fontSize: '0.78rem', color: 'var(--gold)', marginBottom: 10 }}>
                {def.full} — {def.author}
              </div>
              <p className="tafsir-text">{text}</p>
            </>
          )}
        </div>

        <div className="tafsir-foot">
          <button className="btn" onClick={() => onNavigate(-1)} disabled={!surah || ayahN! <= 1}>
            → الآية السابقة
          </button>
          <button
            className="btn"
            onClick={() => onNavigate(1)}
            disabled={!surah || ayahN! >= surah.numberOfAyahs}
          >
            الآية التالية →
          </button>
        </div>
      </aside>
    </>
  )
}
