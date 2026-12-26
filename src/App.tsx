import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import Home from './pages/Home'
import Reader from './pages/Reader'
import Search from './pages/Search'
import PageView from './pages/PageView'
import Wird from './pages/Wird'
import Adhkar from './pages/Adhkar'
import Notes from './pages/Notes'
import Bookmarks from './pages/Bookmarks'
import Juz from './pages/Juz'
import Sources from './pages/Sources'
import { BrandMark } from './components/Ornaments'
import { OptionsMenu } from './components/OptionsMenu'
import { ToastHost, tt } from './components/Toast'
import { TAFSIRS } from './components/TafsirPanel'
import { getLastPage, getPrayerPrefs, todayKey } from './lib/store'
import { I18nProvider, useI18n } from './i18n/core'
import { nextLocale } from './i18n/locales'
import './styles.css'

/** صفحة الصلاة (adhan) تُحمَّل عند الطلب كي لا يكبر التحميل الأول */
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
    const LAST_KEY = 'quran.prayer.notified.v1'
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
            const stamp = `${todayKey(now)}:${key}`
            let prev = ''
            try {
              prev = localStorage.getItem(LAST_KEY) || ''
            } catch {
              /* تجاهل */
            }
            if (prev === stamp || cancelled) continue
            try {
              localStorage.setItem(LAST_KEY, stamp)
            } catch {
              /* تجاهل */
            }
            try {
              new Notification(tt('app.brand'), {
                body: tt('prayer.notifyBody', { name: tt(`prayer.${key}`) }),
                icon: `${import.meta.env.BASE_URL}icon-192.png`,
                tag: stamp,
              })
            } catch {
              /* تجاهل */
            }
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
  const { t, lang, toggleLang } = useI18n()
  const next = nextLocale(lang)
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
          <button
            className="btn ghost lang-btn"
            onClick={toggleLang}
            title={t('app.langSwitchTo', { lang: next.label })}
            aria-label={t('app.langSwitchTo', { lang: next.label })}
          >
            🌐 {next.label}
          </button>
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
  return (
    <footer>
      {t('app.footerText', { tafsirs: TAFSIRS.map((x) => x.full).join(join) })}
      <br />
      صُنع <span className="heart"> ♥ </span> <b>لوجه الله</b> — صدقة جارية · Made for the sake of Allah
      <br />
      {t('app.footerOss')}{' '}
      <a href="https://github.com/dhariq/quran-app" target="_blank" rel="noreferrer">
        github.com/dhariq/quran-app
      </a>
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
              <Route
                path="/prayer"
                element={
                  <Suspense fallback={<PageLoading />}>
                    <Prayer />
                  </Suspense>
                }
              />
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
          <ToastHost />
          <PrayerNotifier />
        </div>
      </BrowserRouter>
    </I18nProvider>
  )
}
