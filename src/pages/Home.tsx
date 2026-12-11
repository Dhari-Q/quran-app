import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadSurahs } from '../lib/data'
import type { SurahMeta } from '../types'
import { SurahCard } from '../components/SurahCard'
import { Corner, Divider } from '../components/Ornaments'
import { ar, normalizeForSearch, surahSearchText } from '../lib/format'
import { getLastRead, getBookmarks, getLastPage } from '../lib/store'

const FILTERS = [
  { key: 'all', label: 'الكل' },
  { key: 'meccan', label: 'مكية' },
  { key: 'medinan', label: 'مدنية' },
  { key: 'short', label: 'قصيرة ≤ ٢٠' },
  { key: 'medium', label: 'متوسطة ٢١–٥٠' },
  { key: 'long', label: 'طويلة > ٥٠' },
]

export default function Home() {
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<string>('all')
  const last = getLastRead()
  const bookmarks = getBookmarks()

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

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-frame">
          <Corner className="corner tl" />
          <Corner className="corner tr" />
          <Corner className="corner bl" />
          <Corner className="corner br" />
          <h1>المصحف الشريف</h1>
          <p>قراءة كاملة برواية حفص · وتفاسير أهل السنة والجماعة</p>
          <div className="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
        </div>

        {lastSurah && (
          <div className="resume-bar">
            <div>
              <div className="label">متابعة القراءة</div>
              <div className="value">
                {lastSurah.name} — الآية {ar(last!.ayah)}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link className="btn gold" to={`/surah/${lastSurah.number}?a=${last!.ayah}`}>
                متابعة ←
              </Link>
              <Link className="btn" to={`/page/${getLastPage() || 1}`}>
                📖 صفحة بصفحة
              </Link>
            </div>
          </div>
        )}
        {!lastSurah && lastBookmark && (
          <div className="resume-bar">
            <div>
              <div className="label">آخر علامة مرجعية</div>
              <div className="value">
                {lastBookmark.name} — الآية {ar(bookmarks[0].ayah)}
              </div>
            </div>
            <Link className="btn gold" to={`/surah/${lastBookmark.number}?a=${bookmarks[0].ayah}`}>
              فتح ←
            </Link>
          </div>
        )}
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
          placeholder="ابحث عن سورة… (الاسم أو الرقم)"
          aria-label="البحث عن سورة"
        />
        <Link className="search-deep" to="/search" title="بحث نصي في القرآن كاملاً">
          بحث داخل الآيات ←
        </Link>
      </div>

      <div className="filter-bar" role="group" aria-label="تصفية السور">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            className={`chip ${filter === f.key ? 'on' : ''}`}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && <div className="empty">تعذّر تحميل الفهرس: {error}</div>}
      {!surahs && !error && (
        <div className="loading">
          <div className="spinner" />
          جارٍ تحميل الفهرس…
        </div>
      )}
      {surahs && filtered.length === 0 && <div className="empty">لا توجد نتائج مطابقة</div>}
      {surahs && filtered.length > 0 && (
        <div className="grid-count">{filtered.length === 114 ? '١١٤ سورة' : `${ar(filtered.length)} سورة`}</div>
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
          <h2>مفتوح للمطوّرين المسلمين</h2>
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
              شارك في التطوير ←
            </a>
            <a
              className="btn"
              href="https://github.com/dhariq/quran-app/issues"
              target="_blank"
              rel="noreferrer"
            >
              اقترح ميزة 🌟
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
