import { useEffect, useState } from 'react'
import type { Surah } from '../types'
import { loadTafsirSurah } from '../lib/data'
import { ARABIC_TAFSIRS, TAFSIRS, TRANSLATED_TAFSIRS } from '../lib/tafsirs'
import { ar, isSajdah } from '../lib/format'
import { useI18n } from '../i18n/core'
import { Arrow, Icon } from './Icon'

export interface TafsirAyahActions {
  onPlay: () => void
  onCopy: () => void
  onShare: () => void
  onImage: () => void
  onNote: () => void
  noteHas: boolean
  isBookmarked: boolean
  onToggleBookmark: () => void
}

interface Props {
  open: boolean
  surah: Surah | null
  ayahN: number | null
  slug: string
  onSlugChange: (slug: string) => void
  onClose: () => void
  onNavigate: (delta: number) => void
  /** إجراءات الآية المختارة — تظهر داخل لوحة التفسير بدل شريط منفصل في الصفحة */
  actions?: TafsirAyahActions
}

export function TafsirPanel({ open, surah, ayahN, slug, onSlugChange, onClose, onNavigate, actions }: Props) {
  const { t, dir } = useI18n()
  const [text, setText] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [compare, setCompare] = useState(false)
  const [slug2, setSlug2] = useState('muyassar')
  const [text2, setText2] = useState<string>('')
  const [ayahOpen, setAyahOpen] = useState(false)
  // تطبيع: أي slug غير موجود في القائمة (مثل إعداد قديم محفوظ) → أول تفسير
  const effSlug = TAFSIRS.some((t) => t.slug === slug) ? slug : TAFSIRS[0].slug
  const def = TAFSIRS.find((t) => t.slug === effSlug) ?? TAFSIRS[0]
  // منع اختيار التفسير نفسه في العمود الثاني
  const effSlug2 = slug2 === effSlug ? (TAFSIRS.find((t) => t.slug !== effSlug)?.slug ?? effSlug) : slug2
  const def2 = TAFSIRS.find((t) => t.slug === effSlug2) ?? TAFSIRS[1]

  // طيّ نص الآية عند الانتقال لآية أخرى
  useEffect(() => {
    setAyahOpen(false)
  }, [surah?.number, ayahN])

  useEffect(() => {
    if (!open || !surah || !ayahN) {
      setText('')
      setText2('')
      return
    }
    let alive = true
    setLoading(true)
    setError('')
    loadTafsirSurah(effSlug, surah.number)
      .then((arr) => {
        if (!alive) return
        const entry = arr[ayahN - 1]
        setText(entry || t('tafsir.noEntry'))
      })
      .catch((e) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [open, surah, ayahN, effSlug, t])

  // التفسير الثاني (المقارنة)
  useEffect(() => {
    if (!compare || !open || !surah || !ayahN) {
      setText2('')
      return
    }
    let alive = true
    loadTafsirSurah(effSlug2, surah.number)
      .then((arr) => {
        if (!alive) return
        const entry = arr[ayahN - 1]
        setText2(entry || t('tafsir.noEntry'))
      })
      .catch((e) => alive && setText2(t('tafsir.loadFailed', { msg: e.message })))
    return () => {
      alive = false
    }
  }, [compare, open, surah, ayahN, effSlug2, t])

  useEffect(() => {
    // في RTL السهم الأيسر يتقدم للآية التالية، وفي LTR السهم الأيمن هو المتقدم
    const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    const onKey = (e: KeyboardEvent) => {
      if (!open) return
      if (e.key === 'Escape') onClose()
      if (e.key === fwd) onNavigate(1)
      if (e.key === back) onNavigate(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, onNavigate, dir])

  const ayahText = surah && ayahN ? (surah.ayahs[ayahN - 1]?.text ?? '') : ''
  const hasAyah = Boolean(surah && ayahN)

  return (
    <>
      <div className={`scrim ${open ? 'on' : ''}`} onClick={onClose} aria-hidden="true" />
      <aside className={`tafsir-panel ${open ? 'open' : ''} ${compare ? 'cmp' : ''}`} aria-hidden={!open} inert={!open}>
        <div className="tafsir-head">
          <div className="row">
            <h3>{t('tafsir.title')}</h3>
            <button className="tafsir-close" onClick={onClose} aria-label={t('tafsir.close')}>
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="tafsir-select-row">
            <select
              className="tafsir-picker"
              aria-label={t('tafsir.select')}
              value={effSlug}
              onChange={(e) => onSlugChange(e.target.value)}
            >
              <optgroup label={t('tafsir.groupArabic')}>
                {ARABIC_TAFSIRS.map((x) => (
                  <option key={x.slug} value={x.slug}>
                    {x.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t('tafsir.groupTranslated')}>
                {TRANSLATED_TAFSIRS.map((x) => (
                  <option key={x.slug} value={x.slug}>
                    {x.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <button
              className={`cmp-toggle ${compare ? 'on' : ''}`}
              aria-pressed={compare}
              title={t('tafsir.cmpTitle')}
              onClick={() => setCompare((c) => !c)}
            >
              <Icon name="scales" size={14} />
              <span>{t('tafsir.cmpToggle')}</span>
            </button>
          </div>
          {compare && (
            <div className="cmp-second">
              <span className="cmp-label">{t('tafsir.with')}</span>
              <select
                className="tafsir-picker"
                aria-label={t('tafsir.selectSecond')}
                value={effSlug2}
                onChange={(e) => setSlug2(e.target.value)}
              >
                <optgroup label={t('tafsir.groupArabic')}>
                  {ARABIC_TAFSIRS.filter((x) => x.slug !== effSlug).map((x) => (
                    <option key={x.slug} value={x.slug}>
                      {x.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={t('tafsir.groupTranslated')}>
                  {TRANSLATED_TAFSIRS.filter((x) => x.slug !== effSlug).map((x) => (
                    <option key={x.slug} value={x.slug}>
                      {x.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          )}
          {hasAyah && (
            <div
              className={`tafsir-ayah-ref${ayahText.length > 110 ? ' has-toggle' : ''}${ayahOpen ? ' expanded' : ''}`}
            >
              <div className="tafsir-ayah-text" dir="rtl" lang="ar">
                ﴿ {ayahText} ﴾
              </div>
              <div className="tafsir-ayah-meta">
                <span>
                  {t('tafsir.ayahLabel', { surah: surah!.name, n: ar(ayahN!) })}
                  {isSajdah(surah!.number, ayahN!) ? t('tafsir.sajdah') : ''}
                </span>
                {ayahText.length > 110 && (
                  <button
                    type="button"
                    className="tafsir-ayah-toggle"
                    aria-expanded={ayahOpen}
                    onClick={() => setAyahOpen((o) => !o)}
                  >
                    <Icon name={ayahOpen ? 'chevronUp' : 'chevronDown'} size={14} />
                    <span>{t(ayahOpen ? 'tafsir.hideAyah' : 'tafsir.showAyah')}</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {hasAyah && actions && (
          <div className="sel-actions tafsir-actions" role="group" aria-label={t('tafsir.actionsLabel')}>
            <button
              className={`btn ${actions.isBookmarked ? 'gold' : ''}`}
              onClick={actions.onToggleBookmark}
              title={actions.isBookmarked ? t('reader.bookmarkSaved') : t('reader.bookmarkSave')}
              aria-pressed={actions.isBookmarked}
            >
              <Icon name="bookmark" size={15} />
              <span>{t(actions.isBookmarked ? 'reader.bookmarkSaved' : 'reader.bookmark')}</span>
            </button>
            <button className="btn" onClick={actions.onPlay} title={t('reader.playAyah', { n: ar(ayahN!) })}>
              <Icon name="play" size={15} />
              <span>{t('reader.playAyah', { n: ar(ayahN!) })}</span>
            </button>
            <button className="btn" onClick={actions.onCopy} title={t('reader.copyTitle')}>
              <Icon name="copy" size={15} />
              <span>{t('reader.copyAyah')}</span>
            </button>
            <button className="btn" onClick={actions.onShare} title={t('reader.shareTitle')}>
              <Icon name="share" size={15} />
              <span>{t('reader.share')}</span>
            </button>
            <button className="btn" onClick={actions.onImage} title={t('reader.imageTitle')}>
              <Icon name="image" size={15} />
              <span>{t('reader.image')}</span>
            </button>
            <button
              className={`btn ${actions.noteHas ? 'gold' : ''}`}
              onClick={actions.onNote}
              title={t('reader.noteTitle', { n: ar(ayahN!) })}
            >
              <Icon name="note" size={15} />
              <span>{actions.noteHas ? t('reader.noteHas') : t('reader.noteAdd')}</span>
            </button>
          </div>
        )}

        <div className="tafsir-body">
          {!surah || !ayahN ? (
            <div className="loading">{t('tafsir.pickAyah')}</div>
          ) : loading ? (
            <div className="loading">
              <div className="spinner" />
              {t('tafsir.loading', { name: def.full })}
            </div>
          ) : error ? (
            <div className="empty">{error}</div>
          ) : compare ? (
            <div className="cmp-grid">
              <section className="cmp-col">
                <div className="cmp-head" lang={def.lang} dir={def.dir}>
                  {def.full}
                </div>
                <p className="tafsir-text" lang={def.lang} dir={def.dir}>
                  {text}
                </p>
              </section>
              <section className="cmp-col">
                <div className="cmp-head" lang={def2.lang} dir={def2.dir}>
                  {def2.full}
                </div>
                <p className="tafsir-text" lang={def2.lang} dir={def2.dir}>
                  {text2 || <span className="loading">{t('tafsir.loadingShort')}</span>}
                </p>
              </section>
            </div>
          ) : (
            <>
              <div
                className="tafsir-source-line"
                lang={def.lang}
                dir={def.dir}
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--gold)',
                  marginBottom: 10,
                }}
              >
                {def.full} — {def.author}
              </div>
              <p className="tafsir-text" lang={def.lang} dir={def.dir}>
                {text}
              </p>
            </>
          )}
        </div>

        <div className="tafsir-foot">
          <button className="btn" onClick={() => onNavigate(-1)} disabled={!surah || ayahN! <= 1}>
            <Arrow dir="back" size={15} />
            <span>{t('tafsir.prevAyah')}</span>
          </button>
          <button className="btn" onClick={() => onNavigate(1)} disabled={!surah || ayahN! >= surah.numberOfAyahs}>
            <span>{t('tafsir.nextAyah')}</span>
            <Arrow dir="forward" size={15} />
          </button>
        </div>
      </aside>
    </>
  )
}
