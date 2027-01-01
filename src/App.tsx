import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect } from 'react'
import Home from './pages/Home'
import { BrandMark } from './components/Ornaments'
import { Icon, type IconName } from './components/Icon'
import { LanguageMenu } from './components/LanguageMenu'
import { OptionsMenu } from './components/OptionsMenu'
import { ToastHost, tt } from './components/Toast'
import { ARABIC_TAFSIRS } from './lib/tafsirs'
import { getLastPage, getPrayerPrefs, todayKey } from './lib/store'
import { claimPrayerNotice, prayerNoticeKey, showPrayerNotification } from './lib/prayerNotice'
import { toggleTheme, useTheme } from './lib/theme'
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

function MenuLink({
  to,
  icon,
  label,
  title,
  active,
  close,
}: {
  to: string
  icon: IconName
  label: string
  title?: string
  active?: boolean
  close: () => void
}) {
  return (
    <Link
      className={`btn ghost menu-item${active ? ' active' : ''}`}
      to={to}
      title={title ?? label}
      onClick={close}
      aria-current={active ? 'page' : undefined}
    >
      <Icon name={icon} size={16} />
      <span>{label}</span>
    </Link>
  )
}

function MenuThemeItem({ close }: { close: () => void }) {
  const { t } = useI18n()
  const theme = useTheme()
  return (
    <button
      className="btn ghost menu-item"
      onClick={() => {
        toggleTheme()
        close()
      }}
    >
      <Icon name={theme === 'paper' ? 'moon' : 'sun'} size={16} />
      <span>{t(theme === 'paper' ? 'app.themeToNight' : 'app.themeToPaper')}</span>
    </button>
  )
}

function Header({ pathname }: { pathname: string }) {
  const { t } = useI18n()
  const isActive = (to: string) => (to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`))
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
                <div className="menu-sep labeled">
                  <span>{t('app.menuRead')}</span>
                </div>
                <MenuLink
                  to="/search"
                  icon="search"
                  label={t('app.search')}
                  title={t('app.searchTitle')}
                  active={isActive('/search')}
                  close={close}
                />
                <MenuLink
                  to={`/page/${getLastPage() || 1}`}
                  icon="bookOpen"
                  label={t('app.mushaf')}
                  title={t('app.mushafTitle')}
                  active={isActive('/page')}
                  close={close}
                />
                <MenuLink
                  to="/juz"
                  icon="layers"
                  label={t('app.juzIndex')}
                  title={t('app.juzIndexTitle')}
                  active={isActive('/juz')}
                  close={close}
                />
                <MenuLink to="/" icon="home" label={t('app.index')} active={isActive('/')} close={close} />
                <div className="menu-sep labeled">
                  <span>{t('app.menuTools')}</span>
                </div>
                <MenuLink
                  to="/prayer"
                  icon="mosque"
                  label={t('app.prayer')}
                  active={isActive('/prayer')}
                  close={close}
                />
                <MenuLink to="/wird" icon="calendar" label={t('app.wird')} active={isActive('/wird')} close={close} />
                <MenuLink
                  to="/adhkar"
                  icon="beads"
                  label={t('app.adhkar')}
                  active={isActive('/adhkar')}
                  close={close}
                />
                <MenuLink to="/notes" icon="note" label={t('app.notes')} active={isActive('/notes')} close={close} />
                <MenuLink
                  to="/bookmarks"
                  icon="bookmark"
                  label={t('app.bookmarks')}
                  title={t('app.bookmarksTitle')}
                  active={isActive('/bookmarks')}
                  close={close}
                />
                <MenuLink
                  to="/storage"
                  icon="storage"
                  label={t('app.storage')}
                  active={isActive('/storage')}
                  close={close}
                />
                <div className="menu-sep labeled">
                  <span>{t('app.menuAbout')}</span>
                </div>
                <MenuLink
                  to="/sources"
                  icon="scales"
                  label={t('app.sources')}
                  title={t('app.sourcesDocTitle')}
                  active={isActive('/sources')}
                  close={close}
                />
                <MenuThemeItem close={close} />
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

function AppShell() {
  const { pathname } = useLocation()
  // صفحات القراءة لها رأس سياقي واحد خاص بها (بدل رأسين متتاليين)
  const reading = pathname.startsWith('/surah/') || pathname.startsWith('/page/')
  return (
    <>
      <div className="bg-decor" aria-hidden="true" />
      <div className="app">
        {!reading && <Header pathname={pathname} />}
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
    </>
  )
}

export default function App() {
  return (
    <I18nProvider>
      <BrowserRouter basename={basename}>
        <AppShell />
      </BrowserRouter>
    </I18nProvider>
  )
}
