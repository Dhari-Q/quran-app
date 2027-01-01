import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadPages, loadSurahs } from '../lib/data'
import { getJuzList } from '../lib/juz'
import { getWird } from '../lib/store'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'
import { Arrow } from '../components/Icon'
import type { PagesData, SurahMeta } from '../types'

export default function Juz() {
  const { t } = useI18n()
  const [pages, setPages] = useState<PagesData | null>(null)
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null)
  const [error, setError] = useState('')
  const readPages = useMemo(() => new Set(Object.values(getWird().pages).flat()), [])

  useEffect(() => {
    document.title = t('juz.docTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  useEffect(() => {
    let alive = true
    Promise.all([loadPages(), loadSurahs()])
      .then(([p, s]) => {
        if (!alive) return
        setPages(p)
        setSurahs(s)
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])

  const juzList = useMemo(() => (pages ? getJuzList(pages) : []), [pages])
  // نحذف كلمة «سُورَةُ» المرفوعة من الاسم لأن السياق «من … إلى …» يقتضي الجر
  const surahName = (n: number) => (surahs?.[n - 1]?.name ?? `${n}`).replace(/^سُورَةُ\s+/, '')

  return (
    <div className="container feature-page">
      <div className="feature-nav">
        <Link className="btn ghost" to="/">
          <Arrow dir="back" size={15} />
          <span>{t('app.index')}</span>
        </Link>
      </div>

      <header className="feature-head">
        <h2>{t('juz.title')}</h2>
        <p className="sub">{t('juz.sub')}</p>
      </header>

      {error && <div className="feature-card empty-card">{t('juz.loadError', { error })}</div>}
      {!pages && !error && (
        <div className="loading">
          <div className="spinner" />
          {t('juz.loading')}
        </div>
      )}

      <div className="juz-grid">
        {juzList.map((j) => {
          const total = j.endPage - j.startPage + 1
          let read = 0
          for (let n = j.startPage; n <= j.endPage; n++) if (readPages.has(n)) read++
          const pct = Math.min(100, Math.round((read / total) * 100))
          return (
            <Link key={j.n} className="juz-card" to={`/page/${j.startPage}`}>
              <span className="juz-num">{ar(j.n)}</span>
              <span className="juz-info">
                <span className="juz-name">{t('juz.n', { n: ar(j.n) })}</span>
                <span className="juz-range">
                  {t('juz.range', {
                    from: `${surahName(j.firstSurah)} ${ar(j.firstAyah)}`,
                    to: `${surahName(j.lastSurah)} ${ar(j.lastAyah)}`,
                  })}
                </span>
                <span className="juz-foot">
                  <span>{t('juz.startPage', { n: ar(j.startPage) })}</span>
                  <span>{t('juz.readProgress', { read: ar(read), total: ar(total) })}</span>
                </span>
                <span className="juz-bar" aria-hidden="true">
                  <i style={{ width: `${pct}%` }} />
                </span>
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
