import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadSurahs } from '../lib/data'
import type { SurahMeta } from '../types'
import { SurahCard } from '../components/SurahCard'
import { Corner, Divider } from '../components/Ornaments'
import { ar, normalizeForSearch, surahSearchText } from '../lib/format'
import { getLastRead, getBookmarks, getLastPage, getWird } from '../lib/store'
import { summarizeWird } from '../lib/wird'
import { useI18n } from '../i18n/core'

const FILTERS = [
  { key: 'all', labelKey: 'home.filter.all' },
  { key: 'meccan', labelKey: 'home.filter.meccan' },
  { key: 'medinan', labelKey: 'home.filter.medinan' },
  { key: 'short', labelKey: 'home.filter.short' },
  { key: 'medium', labelKey: 'home.filter.medium' },
  { key: 'long', labelKey: 'home.filter.long' },
] as const

export default function Home() {
  const { t } = useI18n()
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<string>('all')
  const last = getLastRead()
  const bookmarks = getBookmarks()

  useEffect(() => {
    document.title = t('app.docTitle')
  }, [t])

  useEffect(() => {
    let alive = true
    loadSurahs()
      .then((d) => alive && setSurahs(d))
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])

  const filtered = useMemo(() => {
    if (!surahs) return []
    let list = surahs
    if (filter === 'meccan') list = list.filter((s) => s.revelationType === 'Meccan')
    else if (filter === 'medinan') list = list.filter((s) => s.revelationType === 'Medinan')
    else if (filter === 'short') list = list.filter((s) => s.numberOfAyahs <= 20)
    else if (filter === 'medium') list = list.filter((s) => s.numberOfAyahs > 20 && s.numberOfAyahs <= 50)
    else if (filter === 'long') list = list.filter((s) => s.numberOfAyahs > 50)
    const q = normalizeForSearch(query)
    if (!q) return list
    return list.filter((s) => surahSearchText(s).includes(q))
  }, [surahs, query, filter])

  const lastSurah = last && surahs ? surahs[last.surah - 1] : null
  const lastBookmark = bookmarks[0] && surahs ? surahs[bookmarks[0].surah - 1] : null
  const wird = useMemo(() => summarizeWird(getWird()), [])
  const wirdPct = Math.min(100, Math.round((wird.todayRead / wird.targetPerDay) * 100))

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-frame">
          <Corner className="corner tl" />
          <Corner className="corner tr" />
          <Corner className="corner bl" />
          <Corner className="corner br" />
          <h1>{t('app.brand')}</h1>
          <p>{t('home.heroSub')}</p>
          <div className="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
        </div>

        {lastSurah && (
          <div className="resume-bar">
            <div>
              <div className="label">{t('home.resumeLabel')}</div>
              <div className="value">
                {lastSurah.name} — {t('home.ayahOf', { n: ar(last!.ayah) })}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link className="btn gold" to={`/surah/${lastSurah.number}?a=${last!.ayah}`}>
                {t('home.resumeBtn')}
              </Link>
              <Link className="btn" to={`/page/${getLastPage() || 1}`}>
                {t('home.pageByPage')}
              </Link>
            </div>
          </div>
        )}
        {!lastSurah && lastBookmark && (
          <div className="resume-bar">
            <div>
              <div className="label">{t('home.bookmarkLabel')}</div>
              <div className="value">
                {lastBookmark.name} — {t('home.ayahOf', { n: ar(bookmarks[0].ayah) })}
              </div>
            </div>
            <Link className="btn gold" to={`/surah/${lastBookmark.number}?a=${bookmarks[0].ayah}`}>
              {t('home.openBtn')}
            </Link>
          </div>
        )}

        <div className="wird-home">
          <div className="wird-home-info">
            <div className="label">📅 {t('wird.homeTitle')}</div>
            <div className="value">
              {t('wird.homeLine', { read: ar(wird.todayRead), target: ar(wird.targetPerDay) })}
              {wird.active && (
                <span className="wird-home-plan">
                  {' '}
                  · {t('wird.dayOf', { d: ar(wird.dayNumber), m: ar(wird.plan) })}
                </span>
              )}
            </div>
            <div className="wird-home-bar" role="presentation">
              <i style={{ width: `${wirdPct}%` }} />
            </div>
          </div>
          <div className="wird-home-actions">
            <Link className="btn gold" to="/wird">
              {t('wird.homeOpen')}
            </Link>
            <Link className="btn" to={`/page/${wird.active ? wird.nextPage : getLastPage() || 1}`}>
              {t('wird.openPage')}
            </Link>
          </div>
        </div>
      </section>

      <Divider />

      <div className="search-wrap">
        <svg className="icon" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
          <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('home.searchPlaceholder')}
          aria-label={t('home.searchAria')}
        />
        <Link className="search-deep" to="/search" title={t('home.searchDeepTitle')}>
          {t('home.searchDeepLabel')}
        </Link>
      </div>

      <div className="filter-bar" role="group" aria-label={t('home.filterAria')}>
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`chip ${filter === f.key ? 'on' : ''}`}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
          >
            {t(f.labelKey)}
          </button>
        ))}
      </div>

      {error && <div className="empty">{t('home.loadError', { error })}</div>}
      {!surahs && !error && (
        <div className="loading">
          <div className="spinner" />
          {t('home.loadingIndex')}
        </div>
      )}
      {surahs && filtered.length === 0 && <div className="empty">{t('home.noResults')}</div>}
      {surahs && filtered.length > 0 && (
        <div className="grid-count">{t('home.surahCount', { n: ar(filtered.length) })}</div>
      )}

      <div className="surah-grid">
        {filtered.map((s) => (
          <SurahCard key={s.number} s={s} />
        ))}
      </div>

      <section className="dev-invite">
        <div className="dev-invite-frame">
          <Corner className="corner tl" />
          <Corner className="corner tr" />
          <Corner className="corner bl" />
          <Corner className="corner br" />
          <div className="dev-invite-ayah">
            «مَن دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ»
          </div>
          <h2>{t('home.devTitle')}</h2>
          <p>
            صُنع هذا التطبيق <b>لوجه الله</b> كصدقة جارية — مفتوح المصدر بالكامل، ونرحّب بمساهمتك في تطويره
            وإثرائه لخدمة كتاب الله.
          </p>
          <p className="en">
            Built <b>for the sake of Allah</b> as ongoing charity — fully open source. Muslim developers are
            warmly invited to contribute, improve and extend it.
          </p>
          <div className="dev-invite-actions">
            <a className="btn gold" href="https://github.com/dhariq/quran-app" target="_blank" rel="noreferrer">
              {t('home.contributeBtn')}
            </a>
            <a
              className="btn"
              href="https://github.com/dhariq/quran-app/issues"
              target="_blank"
              rel="noreferrer"
            >
              {t('home.suggestBtn')}
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
