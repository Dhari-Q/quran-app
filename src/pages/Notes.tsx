import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs } from '../lib/data'
import { deleteNote, getNotes } from '../lib/store'
import { ar, normalizeForSearch } from '../lib/format'
import { useI18n } from '../i18n/core'
import { toast } from '../components/Toast'
import { Arrow, Icon } from '../components/Icon'
import type { Note, QuranData, SurahMeta } from '../types'

export default function Notes() {
  const { t, lang } = useI18n()
  const [notes, setNotes] = useState<Note[]>(() => getNotes())
  const [quran, setQuran] = useState<QuranData | null>(null)
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null)
  const [query, setQuery] = useState('')

  useEffect(() => {
    document.title = t('notes.docTitle')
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
  const ayahText = (n: Note) => quran?.surahs[n.surah - 1]?.ayahs[n.ayah - 1]?.text ?? ''

  const sorted = useMemo(() => [...notes].sort((a, b) => b.ts - a.ts), [notes])

  const filtered = useMemo(() => {
    const q = normalizeForSearch(query)
    if (!q) return sorted
    return sorted.filter((n) => {
      const name = surahs?.[n.surah - 1]?.name ?? ''
      const ayah = quran?.surahs[n.surah - 1]?.ayahs[n.ayah - 1]?.text ?? ''
      return normalizeForSearch(`${n.text} ${name} ${ayah} ${n.surah} ${n.ayah}`).includes(q)
    })
  }, [sorted, query, surahs, quran])

  const remove = (n: Note) => {
    setNotes(deleteNote(n.surah, n.ayah))
    toast(t('notes.deleted'))
  }

  const exportNotes = () => {
    const lines: string[] = [`# ${t('notes.title')} — ${t('app.brand')}`, '']
    for (const n of sorted) {
      lines.push(`## ${surahName(n.surah)} — ${lang === 'ar' ? 'الآية' : 'Ayah'} ${n.ayah}`)
      lines.push('')
      const txt = ayahText(n)
      if (txt) {
        lines.push(`> ﴿${txt}﴾`)
        lines.push('')
      }
      lines.push(n.text)
      lines.push('')
    }
    const blob = new Blob([lines.join('\n')], {
      type: 'text/markdown;charset=utf-8',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'quran-notes.md'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 5000)
    toast(t('notes.exportDone'))
  }

  return (
    <div className="container feature-page">
      <div className="feature-nav">
        <Link className="btn ghost" to="/">
          <Arrow dir="back" size={15} />
          <span>{t('app.index')}</span>
        </Link>
      </div>

      <header className="feature-head">
        <h2>{t('notes.title')}</h2>
        <p className="sub">{t('notes.sub')}</p>
      </header>

      <div className="search-wrap notes-search">
        <div className="search-field">
          <Icon name="search" size={18} className="search-icon" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('notes.searchPlaceholder')}
            aria-label={t('notes.searchAria')}
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')} aria-label={t('search.clearAria')}>
              <Icon name="close" size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="notes-bar">
        <span className="adhkar-progress">
          {query.trim()
            ? t('notes.filteredCount', { shown: ar(filtered.length), total: ar(notes.length) })
            : t('notes.count', { n: ar(notes.length) })}
        </span>
        <button className="btn" onClick={exportNotes} disabled={notes.length === 0}>
          <Icon name="download" size={15} />
          <span>{t('notes.export')}</span>
        </button>
      </div>

      {notes.length === 0 && <div className="feature-card empty-card">{t('notes.empty')}</div>}
      {notes.length > 0 && filtered.length === 0 && <div className="feature-card empty-card">{t('notes.noMatch')}</div>}

      <div className="notes-list">
        {filtered.map((n) => (
          <article className="note-card" key={`${n.surah}:${n.ayah}`}>
            <div className="note-head">
              <span className="note-ref">
                {t('notes.ayahLabel', {
                  surah: surahName(n.surah),
                  n: ar(n.ayah),
                })}
              </span>
              <span className="note-actions">
                <Link className="btn ghost" to={`/surah/${n.surah}?a=${n.ayah}`}>
                  {t('notes.openAyah')}
                </Link>
                <button className="btn ghost" onClick={() => remove(n)} title={t('notes.deleteTitle')}>
                  {t('notes.delete')}
                </button>
              </span>
            </div>
            {ayahText(n) && (
              <p className="note-ayah" dir="rtl" lang="ar">
                ﴿{ayahText(n)}﴾
              </p>
            )}
            <p className="note-text" dir="auto">
              {n.text}
            </p>
          </article>
        ))}
      </div>
    </div>
  )
}
