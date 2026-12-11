import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs } from '../lib/data'
import { getSearchIndex, searchQuran, type SearchHit } from '../lib/search'
import type { QuranData, SurahMeta } from '../types'
import { ar } from '../lib/format'

const SUGGESTIONS = ['الرَّحْمَن', 'التَّوْبَة', 'يَوْمِ الْقِيَامَة', 'الصَّبْر', 'الجَنَّة', 'الصَّلَاة']

export default function Search() {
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
    const t = window.setTimeout(() => setDebounced(query), 180)
    return () => window.clearTimeout(t)
  }, [query])

  const index = useMemo(() => (quran ? getSearchIndex(quran) : null), [quran])

  const hits: SearchHit[] = useMemo(() => {
    if (!index || debounced.trim().length < 2) return []
    return searchQuran(index, debounced)
  }, [index, debounced])

  const surahName = (n: number) => surahs[n - 1]?.name ?? `سورة ${n}`
  const tooShort = debounced.trim().length === 1

  return (
    <div className="container">
      <header className="search-page-head">
        <h1>البحث في القرآن</h1>
        <p>بحث نصي في ٦٢٣٦ آية — يتجاهل التشكيل ويوحّد الهمزات</p>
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
          placeholder="اكتب كلمة أو جزءاً من آية…"
          aria-label="البحث في نص القرآن"
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')} aria-label="مسح">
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

      {error && <div className="empty">تعذّر تحميل المصحف: {error}</div>}
      {!quran && !error && (
        <div className="loading">
          <div className="spinner" />
          جارٍ تجهيز فهرس البحث…
        </div>
      )}

      {quran && tooShort && (
        <div className="empty">اكتب حرفين على الأقل لبدء البحث</div>
      )}

      {quran && debounced.trim().length >= 2 && (
        <div className="search-count">
          {hits.length > 0
            ? hits.length >= 200
              ? 'تم العثور على ٢٠٠ نتيجة أو أكثر'
              : `تم العثور على ${ar(hits.length)} ${hits.length === 1 ? 'نتيجة' : 'نتائج'}`
            : 'لا توجد نتائج مطابقة'}
        </div>
      )}

      <div className="hit-list">
        {hits.map((h) => (
          <Link key={`${h.surah}:${h.ayah}`} to={`/surah/${h.surah}?a=${h.ayah}`} className="hit-card">
            <span className="hit-ref">
              {surahName(h.surah)} — الآية {ar(h.ayah)}
            </span>
            <span className="hit-text">
              {h.parts.map((p, i) =>
                p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>,
              )}
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}
