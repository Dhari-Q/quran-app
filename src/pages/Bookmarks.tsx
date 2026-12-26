import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs } from '../lib/data'
import { getBookmarks, removeBookmark } from '../lib/store'
import { ar, normalizeForSearch } from '../lib/format'
import { useI18n } from '../i18n/core'
import { toast } from '../components/Toast'
import type { Bookmark, QuranData, SurahMeta } from '../types'

export default function Bookmarks() {
  const { t } = useI18n()
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(() => getBookmarks())
  const [quran, setQuran] = useState<QuranData | null>(null)
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    document.title = t('bookmarks.docTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  useEffect(() => {
    let alive = true
    Promise.all([loadQuran(), loadSurahs()]).then(([q, s]) => {
      if (!alive) return
      setQuran(q)
      setSurahs(s)
    })
    return () => {
      alive = false
    }
  }, [])

  const surahName = (n: number) => surahs?.[n - 1]?.name ?? `${n}`
  const ayahText = (b: Bookmark) => quran?.surahs[b.surah - 1]?.ayahs[b.ayah - 1]?.text ?? ''

  const sorted = useMemo(() => [...bookmarks].sort((a, b) => b.ts - a.ts), [bookmarks])

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query)
    if (!q) return sorted
    return sorted.filter((b) => {
      const meta = surahs?.[b.surah - 1]
      const ayah = quran?.surahs[b.surah - 1]?.ayahs[b.ayah - 1]?.text ?? ''
      return normalizeForSearch(`${meta?.name ?? ''} ${meta?.englishName ?? ''} ${ayah} ${b.surah} ${b.ayah}`).includes(
        q,
      )
    })
  }, [sorted, query, surahs, quran])

  const remove = (b: Bookmark) => {
    setBookmarks(removeBookmark(b.surah, b.ayah))
    toast(t('bookmarks.removed'))
  }

  return (
    <div className="container feature-page">
      <div className="feature-nav">
        <Link className="btn ghost" to="/">
          ← {t('app.index')}
        </Link>
      </div>

      <header className="feature-head">
        <h2>{t('bookmarks.title')}</h2>
        <p className="sub">{t('bookmarks.sub')}</p>
      </header>

      <div className="search-wrap notes-search">
        <svg className="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('bookmarks.searchPlaceholder')}
          aria-label={t('bookmarks.searchAria')}
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery('')} aria-label={t('search.clearAria')}>
            ✕
          </button>
        )}
      </div>

      <div className="notes-bar">
        <span className="adhkar-progress">
          {query.trim()
            ? t('bookmarks.filteredCount', { shown: ar(filtered.length), total: ar(bookmarks.length) })
            : t('bookmarks.count', { n: ar(bookmarks.length) })}
        </span>
      </div>

      {bookmarks.length === 0 && <div className="feature-card empty-card">{t('bookmarks.empty')}</div>}
      {bookmarks.length > 0 && filtered.length === 0 && (
        <div className="feature-card empty-card">{t('bookmarks.noMatch')}</div>
      )}

      <div className="notes-list">
        {filtered.map((b) => (
          <article className="note-card" key={`${b.surah}:${b.ayah}`}>
            <div className="note-head">
              <span className="note-ref">
                {t('bookmarks.ayahLabel', {
                  surah: surahName(b.surah),
                  n: ar(b.ayah),
                })}
              </span>
              <span className="note-actions">
                <Link className="btn ghost" to={`/surah/${b.surah}?a=${b.ayah}`}>
                  {t('bookmarks.openAyah')}
                </Link>
                <button className="btn ghost" onClick={() => remove(b)} title={t('bookmarks.removeTitle')}>
                  {t('bookmarks.remove')}
                </button>
              </span>
            </div>
            {ayahText(b) && (
              <p className="note-ayah" dir="rtl" lang="ar">
                ﴿{ayahText(b)}﴾
              </p>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
