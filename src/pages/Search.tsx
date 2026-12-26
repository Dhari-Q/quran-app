import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs, loadTafsirAll, loadTranslation, TAFSIR_MISSING } from '../lib/data'
import {
  getSearchIndex,
  indexTafsir,
  indexTranslation,
  searchIndex,
  searchQuran,
  type IndexedAyah,
  type SearchHit,
} from '../lib/search'
import { getPrefs, setPrefs } from '../lib/store'
import { TAFSIRS } from '../components/TafsirPanel'
import { TRANSLATIONS, getTranslation } from '../lib/translations'
import type { QuranData, SurahMeta } from '../types'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'

const SUGGESTIONS = ['الرَّحْمَن', 'التَّوْبَة', 'يَوْمِ الْقِيَامَة', 'الصَّبْر', 'الجَنَّة', 'الصَّلَاة']
const TAFSIR_SUGGESTIONS = ['الرحمن', 'التقوى', 'الصبر', 'الإخلاص', 'الجنة', 'التوبة']
const TRANSLATION_SUGGESTIONS: Record<string, string[]> = {
  en: ['mercy', 'patience', 'paradise', 'prayer', 'thanks'],
  fr: ['miséricorde', 'patience', 'paradis', 'prière'],
  es: ['misericordia', 'paciencia', 'paraíso', 'oración'],
  id: ['rahmat', 'sabar', 'surga', 'shalat'],
  ms: ['rahmat', 'sabar', 'syurga', 'doa'],
  tr: ['rahmet', 'sabır', 'cennet', 'namaz'],
  ru: ['милость', 'терпение', 'рай', 'молитва'],
  ur: ['رحمت', 'صبر', 'جنت', 'نماز'],
}
const SKIP_TEXTS = new Set([TAFSIR_MISSING])

type Mode = 'quran' | 'tafsir' | 'translation'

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
  const [transSlug, setTransSlug] = useState(() => {
    const p = getPrefs().translation
    return getTranslation(p) ? p : TRANSLATIONS[0].slug
  })
  const [transIndex, setTransIndex] = useState<IndexedAyah[] | null>(null)
  const [indexedTransSlug, setIndexedTransSlug] = useState('')
  const [transLoading, setTransLoading] = useState(false)
  const [transError, setTransError] = useState('')
  const transIndexCache = useRef(new Map<string, IndexedAyah[]>())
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
  const wantTrans = mode === 'translation' && longEnough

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

  // تحميل الترجمة المختارة وفهرستها للبحث (تُخزَّن الفهرسة لكل ترجمة كي لا تتكرر)
  useEffect(() => {
    if (!wantTrans || indexedTransSlug === transSlug) return
    setTransError('')
    const cached = transIndexCache.current.get(transSlug)
    if (cached) {
      setTransIndex(cached)
      setIndexedTransSlug(transSlug)
      setTransLoading(false)
      return
    }
    let alive = true
    setTransIndex(null)
    setTransLoading(true)
    loadTranslation(transSlug)
      .then((data) => {
        if (!alive) return
        const idx = indexTranslation(data)
        transIndexCache.current.set(transSlug, idx)
        setTransIndex(idx)
        setIndexedTransSlug(transSlug)
      })
      .catch((e) => alive && setTransError(e.message))
      .finally(() => alive && setTransLoading(false))
    return () => {
      alive = false
    }
  }, [wantTrans, transSlug, indexedTransSlug])

  const hits: SearchHit[] = useMemo(() => {
    if (!longEnough) return []
    if (mode === 'tafsir') {
      if (!tafsirIndex || indexedSlug !== tafsirSlug) return []
      return searchIndex(tafsirIndex, debounced)
    }
    if (mode === 'translation') {
      if (!transIndex || indexedTransSlug !== transSlug) return []
      return searchIndex(transIndex, debounced)
    }
    if (!index) return []
    return searchQuran(index, debounced)
  }, [
    mode,
    index,
    tafsirIndex,
    indexedSlug,
    tafsirSlug,
    transIndex,
    indexedTransSlug,
    transSlug,
    debounced,
    longEnough,
  ])

  const surahName = (n: number) => surahs[n - 1]?.name ?? t('search.surahFallback', { n })
  const tooShort = debounced.trim().length === 1
  const tafsirDef = TAFSIRS.find((x) => x.slug === tafsirSlug) ?? TAFSIRS[0]
  const tafsirReady = Boolean(tafsirIndex && indexedSlug === tafsirSlug)
  const transDef = getTranslation(transSlug) ?? TRANSLATIONS[0]
  const transReady = Boolean(transIndex && indexedTransSlug === transSlug)

  const showCount =
    longEnough &&
    (mode === 'quran'
      ? Boolean(quran) && !error
      : mode === 'tafsir'
        ? tafsirReady && !tafsirLoading && !tafsirError
        : transReady && !transLoading && !transError)

  const subtitle =
    mode === 'quran'
      ? t('search.subtitle', { count: t('home.ayahCount', { n: ar(6236) }) })
      : mode === 'tafsir'
        ? t('search.subtitleTafsir')
        : t('search.subtitleTranslation')
  const placeholder =
    mode === 'quran'
      ? t('search.placeholder')
      : mode === 'tafsir'
        ? t('search.tafsirPlaceholder')
        : t('search.translationPlaceholder')
  const suggestions =
    mode === 'quran'
      ? SUGGESTIONS
      : mode === 'tafsir'
        ? TAFSIR_SUGGESTIONS
        : (TRANSLATION_SUGGESTIONS[transDef.code] ?? TRANSLATION_SUGGESTIONS.en)

  const pickTafsir = (slug: string) => {
    setTafsirSlug(slug)
    setPrefs({ tafsir: slug })
  }

  return (
    <div className="container">
      <header className="search-page-head">
        <h1>{t('search.title')}</h1>
        <p>{subtitle}</p>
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
        <button
          role="tab"
          aria-selected={mode === 'translation'}
          className={mode === 'translation' ? 'on' : ''}
          onClick={() => setMode('translation')}
        >
          {t('search.modeTranslation')}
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

      {mode === 'translation' && (
        <div className="tafsir-select search-tafsirs" role="tablist" aria-label={t('search.translationPick')}>
          {TRANSLATIONS.map((tr) => (
            <button
              key={tr.slug}
              role="tab"
              aria-selected={tr.slug === transSlug}
              className={tr.slug === transSlug ? 'on' : ''}
              title={`${tr.label} — ${tr.author}`}
              onClick={() => setTransSlug(tr.slug)}
            >
              {tr.label}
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
          placeholder={placeholder}
          aria-label={t('app.searchTitle')}
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')} aria-label={t('search.clearAria')}>
            ✕
          </button>
        )}
      </div>

      <div className="search-suggest">
        {suggestions.map((s) => (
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

      {wantTrans && transLoading && (
        <div className="loading">
          <div className="spinner" />
          {t('search.translationLoading', { name: `${transDef.label} — ${transDef.author}` })}
        </div>
      )}
      {mode === 'translation' && transError && (
        <div className="empty">{t('search.translationLoadError', { name: transDef.label, error: transError })}</div>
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
        {hits.map((h) => {
          const suffix = mode === 'tafsir' ? '&tafsir=1' : mode === 'translation' ? `&translation=${transSlug}` : ''
          return (
            <Link key={`${h.surah}:${h.ayah}`} to={`/surah/${h.surah}?a=${h.ayah}${suffix}`} className="hit-card">
              <span className="hit-ref">
                {surahName(h.surah)} — {t('home.ayahOf', { n: ar(h.ayah) })}
                {mode === 'tafsir' && <span className="hit-src"> · {tafsirDef.full}</span>}
                {mode === 'translation' && (
                  <span className="hit-src">
                    {' '}
                    · {transDef.label} — {transDef.author}
                  </span>
                )}
              </span>
              <span
                className={`hit-text${mode === 'translation' ? ' trans' : ''}`}
                dir={mode === 'translation' ? transDef.dir : 'auto'}
                lang={mode === 'translation' ? transDef.code : undefined}
              >
                {h.parts.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
