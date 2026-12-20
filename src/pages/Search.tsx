import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs } from '../lib/data'
import { getSearchIndex, searchQuran, type SearchHit } from '../lib/search'
import type { QuranData, SurahMeta } from '../types'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'

const SUGGESTIONS = ['الرَّحْمَن', 'التَّوْبَة', 'يَوْمِ الْقِيَامَة', 'الصَّبْر', 'الجَنَّة', 'الصَّلَاة']

export default function Search() {
  const { t } = useI18n()
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [quran, setQuran] = useState<QuranData | null>(null)
  const [surahs, setSurahs] = useState<SurahMeta[]>([])
  const [error, setError] = useState('')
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

  const hits: SearchHit[] = useMemo(() => {
    if (!index || debounced.trim().length < 2) return []
    return searchQuran(index, debounced)
  }, [index, debounced])

  const surahName = (n: number) => surahs[n - 1]?.name ?? t('search.surahFallback', { n })
  const tooShort = debounced.trim().length === 1

  return (
    <div className="container">
      <header className="search-page-head">
        <h1>{t('search.title')}</h1>
        <p>
          {t('search.subtitle', {
            count: t('home.ayahCount', { n: ar(6236) }),
          })}
        </p>
      </header>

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
          placeholder={t('search.placeholder')}
          aria-label={t('app.searchTitle')}
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')} aria-label={t('search.clearAria')}>
            ✕
          </button>
        )}
      </div>

      <div className="search-suggest">
        {SUGGESTIONS.map((s) => (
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

      {quran && debounced.trim().length >= 2 && (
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
          <Link key={`${h.surah}:${h.ayah}`} to={`/surah/${h.surah}?a=${h.ayah}`} className="hit-card">
            <span className="hit-ref">
              {surahName(h.surah)} — {t('home.ayahOf', { n: ar(h.ayah) })}
            </span>
            <span className="hit-text">
              {h.parts.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
