import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import Home from './pages/Home'
import { BrandMark } from './components/Ornaments'
import { LanguageMenu } from './components/LanguageMenu'
import { OptionsMenu } from './components/OptionsMenu'
import { ToastHost, tt } from './components/Toast'
import { ARABIC_TAFSIRS } from './lib/tafsirs'
import { getLastPage, getPrayerPrefs, todayKey } from './lib/store'
import { claimPrayerNotice, prayerNoticeKey, showPrayerNotification } from './lib/prayerNotice'
import { I18nProvider, useI18n } from './i18n/core'
import './styles.css'

/** الصفحات الثانوية تُحمَّل عند الطلب (تقسيم الحزمة) كي يبقى التحميل الأول خفيفاً */
const Reader = lazy(() => import('./pages/Reader'))
const Search = lazy(() => import('./pages/Search'))
const PageView = lazy(() => import('./pages/PageView'))
const Wird = lazy(() => import('./pages/Wird'))
const Adhkar = lazy(() => import('./pages/Adhkar'))
const Notes = lazy(() => import('./pages/Notes'))
const Bookmarks = lazy(() => import('./pages/Bookmarks'))
const Juz = lazy(() => import('./pages/Juz'))
const Sources = lazy(() => import('./pages/Sources'))
const Storage = lazy(() => import('./pages/Storage'))
/** صفحة الصلاة (adhan) تُحمَّل عند الطلب أيضاً */
const Prayer = lazy(() => import('./pages/Prayer'))

/** مجلد النشر (/quran-app في الإنتاج، / في التطوير) — الجذر دون شرطة أخيرة */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function PageLoading() {
  const { t } = useI18n()
  return (
    <div className="container loading">
      <div className="spinner" />
      {t('app.loading')}
    </div>
  )
}

/** تنبيه دخول وقت الصلاة عبر إشعارات المتصفح (والتطبيق مفتوح) — يُحمَّل adhan عند الحاجة فقط */
function PrayerNotifier() {
  useEffect(() => {
    let cancelled = false
    const tick = async () => {
      const p = getPrayerPrefs()
      if (!p.notify || p.lat == null || p.lng == null) return
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return
      try {
        const now = new Date()
        const { FIVE_PRAYERS, prayerTimesAt } = await import('./lib/prayer')
        const pt = prayerTimesAt(p.lat, p.lng, now, p.method)
        for (const key of FIVE_PRAYERS) {
          const delta = now.getTime() - pt[key].getTime()
          if (delta >= 0 && delta < 75_000) {
            if (cancelled) continue
            const stamp = prayerNoticeKey(todayKey(now), key)
            // حجز مشترك مع صفحة الصلاة: لا يتكرر الإشعار ولا يُرسل مرتين
            if (!claimPrayerNotice(stamp)) continue
            const title = tt('app.brand')
            const body = tt('prayer.notifyBody', { name: tt(`prayer.${key}`) })
            await showPrayerNotification(title, body, stamp)
          }
        }
      } catch {
        /* تجاهل */
      }
    }
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => {
      cancelled = true
      window.clearInterval(id)
    }
  }, [])
  return null
}

function Header() {
  const { t } = useI18n()
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            <span className="brand-title">{t('app.brand')}</span>
            <div className="brand-sub">{t('app.brandSub')}</div>
          </span>
        </Link>
        <div className="topbar-actions">
          <LanguageMenu />
          <OptionsMenu label={t('app.menu')}>
            {(close) => (
              <>
                <Link className="btn ghost menu-item" to="/search" title={t('app.searchTitle')} onClick={close}>
                  {t('app.search')}
                </Link>
                <Link
                  className="btn ghost menu-item"
                  to={`/page/${getLastPage() || 1}`}
                  title={t('app.mushafTitle')}
                  onClick={close}
                >
                  {t('app.mushaf')}
                </Link>
                <Link className="btn ghost menu-item" to="/juz" title={t('app.juzIndexTitle')} onClick={close}>
                  {t('app.juzIndex')}
                </Link>
                <Link className="btn ghost menu-item" to="/" onClick={close}>
                  {t('app.index')}
                </Link>
                <div className="menu-sep" role="separator" />
                <Link className="btn ghost menu-item" to="/prayer" onClick={close}>
                  {t('app.prayer')}
                </Link>
                <Link className="btn ghost menu-item" to="/wird" onClick={close}>
                  {t('app.wird')}
                </Link>
                <Link className="btn ghost menu-item" to="/adhkar" onClick={close}>
                  {t('app.adhkar')}
                </Link>
                <Link className="btn ghost menu-item" to="/notes" onClick={close}>
                  {t('app.notes')}
                </Link>
                <Link className="btn ghost menu-item" to="/bookmarks" title={t('app.bookmarksTitle')} onClick={close}>
                  {t('app.bookmarks')}
                </Link>
                <Link className="btn ghost menu-item" to="/storage" onClick={close}>
                  {t('app.storage')}
                </Link>
                <div className="menu-sep" role="separator" />
                <Link className="btn ghost menu-item" to="/sources" onClick={close} title={t('app.sourcesDocTitle')}>
                  {t('app.sources')}
                </Link>
              </>
            )}
          </OptionsMenu>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const { t, dir } = useI18n()
  const join = dir === 'rtl' ? '، ' : ', '
  const made = t('app.footerMade')
  const heart = made.indexOf('♥')
  return (
    <footer>
      {t('app.footerText', { tafsirs: ARABIC_TAFSIRS.map((x) => x.full).join(join) })}
      <br />
      {heart >= 0 ? (
        <>
          {made.slice(0, heart)}
          <span className="heart">♥</span>
          {made.slice(heart + 1)}
        </>
      ) : (
        made
      )}
      <br />
      {t('app.footerOss')}{' '}
      <a href="https://github.com/dhariq/quran-app" target="_blank" rel="noreferrer">
        github.com/dhariq/quran-app
      </a>
      <br />
      <Link className="footer-rights" to="/sources">
        {t('app.footerRights')}
      </Link>
    </footer>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter basename={basename}>
        <div className="bg-decor" aria-hidden="true" />
        <div className="app">
          <Header />
          <main>
            <ScrollToTop />
            <Suspense fallback={<PageLoading />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/surah/:n" element={<Reader />} />
                <Route path="/page/:n" element={<PageView />} />
                <Route path="/search" element={<Search />} />
                <Route path="/wird" element={<Wird />} />
                <Route path="/adhkar" element={<Adhkar />} />
                <Route path="/notes" element={<Notes />} />
                <Route path="/bookmarks" element={<Bookmarks />} />
                <Route path="/juz" element={<Juz />} />
                <Route path="/sources" element={<Sources />} />
                <Route path="/storage" element={<Storage />} />
                <Route path="/prayer" element={<Prayer />} />
                <Route path="*" element={<Home />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
          <ToastHost />
          <PrayerNotifier />
        </div>
      </BrowserRouter>
    </I18nProvider>
  )
}
