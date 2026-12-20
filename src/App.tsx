import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import Reader from './pages/Reader'
import Search from './pages/Search'
import PageView from './pages/PageView'
import { BrandMark } from './components/Ornaments'
import { OptionsMenu } from './components/OptionsMenu'
import { ToastHost } from './components/Toast'
import { TAFSIRS } from './components/TafsirPanel'
import { getLastPage } from './lib/store'
import { I18nProvider, useI18n } from './i18n/core'
import { nextLocale } from './i18n/locales'
import './styles.css'

/** مجلد النشر (/quran-app في الإنتاج، / في التطوير) — الجذر دون شرطة أخيرة */
const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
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
                <Link className="btn ghost menu-item" to="/" onClick={close}>
                  {t('app.index')}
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
              <Route path="*" element={<Home />} />
            </Routes>
          </main>
          <Footer />
          <ToastHost />
        </div>
      </BrowserRouter>
    </I18nProvider>
  )
}
