import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs, loadTafsirAll, TAFSIR_MISSING } from '../lib/data'
import { getSearchIndex, indexTafsir, searchIndex, searchQuran, type IndexedAyah, type SearchHit } from '../lib/search'
import { getPrefs, setPrefs } from '../lib/store'
import { TAFSIRS } from '../components/TafsirPanel'
import type { QuranData, SurahMeta } from '../types'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'

const SUGGESTIONS = ['الرَّحْمَن', 'التَّوْبَة', 'يَوْمِ الْقِيَامَة', 'الصَّبْر', 'الجَنَّة', 'الصَّلَاة']
const TAFSIR_SUGGESTIONS = ['الرحمن', 'التقوى', 'الصبر', 'الإخلاص', 'الجنة', 'التوبة']
const SKIP_TEXTS = new Set([TAFSIR_MISSING])

type Mode = 'quran' | 'tafsir'

export default function Search() {
  const { t } = useI18n()
  const [mode, setMode] = useState<Mode>('quran')
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [quran, setQuran] = useState<QuranData | null>(null)
  const [surahs, setSurahs] = useState<SurahMeta[]>([])
  const [error, setError] = useState('')
  const [tafsirSlug, setTafsirSlug] = useState(() => {
    const p = getPrefs().tafsir
    return TAFSIRS.some((x) => x.slug === p) ? p : TAFSIRS[0].slug
  })
  const [tafsirIndex, setTafsirIndex] = useState<IndexedAyah[] | null>(null)
  const [indexedSlug, setIndexedSlug] = useState('')
  const [tafsirLoading, setTafsirLoading] = useState(false)
  const [tafsirProgress, setTafsirProgress] = useState(0)
  const [tafsirError, setTafsirError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
    let alive = true
    Promise.all([loadQuran(), loadSurahs()])
      .then(([q, s]) => {
        if (!alive) return
        setQuran(q)
        setSurahs(s)
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    document.title = t('app.searchDocTitle')
  }, [t])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 180)
    return () => window.clearTimeout(timer)
  }, [query])

  const index = useMemo(() => (quran ? getSearchIndex(quran) : null), [quran])

  const longEnough = debounced.trim().length >= 2
  const wantTafsir = mode === 'tafsir' && longEnough

  // تحميل التفسير المختار وفهرسته للبحث (يبدأ عند الكتابة فقط)
  useEffect(() => {
    if (!wantTafsir || indexedSlug === tafsirSlug) return
    let alive = true
    setTafsirIndex(null)
    setTafsirError('')
    setTafsirLoading(true)
    setTafsirProgress(0)
    loadTafsirAll(tafsirSlug, (done) => {
      if (alive) setTafsirProgress(done)
    })
      .then((data) => {
        if (!alive) return
        setTafsirIndex(indexTafsir(data, SKIP_TEXTS))
        setIndexedSlug(tafsirSlug)
      })
      .catch((e) => alive && setTafsirError(e.message))
      .finally(() => alive && setTafsirLoading(false))
    return () => {
      alive = false
    }
  }, [wantTafsir, tafsirSlug, indexedSlug])

  const hits: SearchHit[] = useMemo(() => {
    if (!longEnough) return []
    if (mode === 'tafsir') {
      if (!tafsirIndex || indexedSlug !== tafsirSlug) return []
      return searchIndex(tafsirIndex, debounced)
    }
    if (!index) return []
    return searchQuran(index, debounced)
  }, [mode, index, tafsirIndex, indexedSlug, tafsirSlug, debounced, longEnough])

  const surahName = (n: number) => surahs[n - 1]?.name ?? t('search.surahFallback', { n })
  const tooShort = debounced.trim().length === 1
  const tafsirDef = TAFSIRS.find((x) => x.slug === tafsirSlug) ?? TAFSIRS[0]
  const tafsirReady = Boolean(tafsirIndex && indexedSlug === tafsirSlug)

  const showCount =
    longEnough && (mode === 'quran' ? Boolean(quran) && !error : tafsirReady && !tafsirLoading && !tafsirError)

  const pickTafsir = (slug: string) => {
    setTafsirSlug(slug)
    setPrefs({ tafsir: slug })
  }

  return (
    <div className="container">
      <header className="search-page-head">
        <h1>{t('search.title')}</h1>
        <p>
          {mode === 'quran'
            ? t('search.subtitle', { count: t('home.ayahCount', { n: ar(6236) }) })
            : t('search.subtitleTafsir')}
        </p>
      </header>

      <div className="mode-tabs" role="tablist" aria-label={t('search.modeAria')}>
        <button
          role="tab"
          aria-selected={mode === 'quran'}
          className={mode === 'quran' ? 'on' : ''}
          onClick={() => setMode('quran')}
        >
          {t('search.modeQuran')}
        </button>
        <button
          role="tab"
          aria-selected={mode === 'tafsir'}
          className={mode === 'tafsir' ? 'on' : ''}
          onClick={() => setMode('tafsir')}
        >
          {t('search.modeTafsir')}
        </button>
      </div>

      {mode === 'tafsir' && (
        <div className="tafsir-select search-tafsirs" role="tablist" aria-label={t('search.tafsirPick')}>
          {TAFSIRS.map((x) => (
            <button
              key={x.slug}
              role="tab"
              aria-selected={x.slug === tafsirSlug}
              className={x.slug === tafsirSlug ? 'on' : ''}
              onClick={() => pickTafsir(x.slug)}
            >
              {x.name}
            </button>
          ))}
        </div>
      )}

      <div className="search-wrap">
        <svg className="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={mode === 'quran' ? t('search.placeholder') : t('search.tafsirPlaceholder')}
          aria-label={t('app.searchTitle')}
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')} aria-label={t('search.clearAria')}>
            ✕
          </button>
        )}
      </div>

      <div className="search-suggest">
        {(mode === 'quran' ? SUGGESTIONS : TAFSIR_SUGGESTIONS).map((s) => (
          <button key={s} className="btn ghost" onClick={() => setQuery(s)}>
            {s}
          </button>
        ))}
      </div>

      {error && <div className="empty">{t('search.loadError', { error })}</div>}
      {!quran && !error && (
        <div className="loading">
          <div className="spinner" />
          {t('search.loading')}
        </div>
      )}

      {quran && tooShort && <div className="empty">{t('search.tooShort')}</div>}

      {wantTafsir && tafsirLoading && (
        <div className="loading">
          <div className="spinner" />
          {t('search.tafsirLoading', { done: ar(tafsirProgress || 1) })}
        </div>
      )}
      {mode === 'tafsir' && tafsirError && (
        <div className="empty">{t('search.tafsirLoadError', { name: tafsirDef.full, error: tafsirError })}</div>
      )}

      {showCount && (
        <div className="search-count">
          {hits.length > 0
            ? hits.length >= 200
              ? t('search.resultsMin')
              : t(hits.length === 1 ? 'search.resultOne' : 'search.resultMany', { n: ar(hits.length) })
            : t('home.noResults')}
        </div>
      )}

      <div className="hit-list">
        {hits.map((h) => (
          <Link
            key={`${h.surah}:${h.ayah}`}
            to={`/surah/${h.surah}?a=${h.ayah}${mode === 'tafsir' ? '&tafsir=1' : ''}`}
            className="hit-card"
          >
            <span className="hit-ref">
              {surahName(h.surah)} — {t('home.ayahOf', { n: ar(h.ayah) })}
              {mode === 'tafsir' && <span className="hit-src"> · {tafsirDef.full}</span>}
            </span>
            <span className="hit-text" dir="auto">
              {h.parts.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
