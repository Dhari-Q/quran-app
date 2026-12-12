import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import Reader from './pages/Reader'
import Search from './pages/Search'
import PageView from './pages/PageView'
import { BrandMark } from './components/Ornaments'
import { ToastHost } from './components/Toast'
import { TAFSIRS } from './components/TafsirPanel'
import { getLastPage } from './lib/store'
import { I18nProvider, useI18n } from './i18n/core'
import './styles.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function Header() {
  const { t, toggleLang } = useI18n()
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#/">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            <span className="brand-title">{t('app.brand')}</span>
            <div className="brand-sub">{t('app.brandSub')}</div>
          </span>
        </a>
        <div className="topbar-actions">
          <a className="btn ghost" href="#/search" title={t('app.searchTitle')}>
            {t('app.search')}
          </a>
          <a
            className="btn ghost"
            href={`#/page/${getLastPage() || 1}`}
            title={t('app.mushafTitle')}
            onClick={(e) => {
              e.preventDefault()
              window.location.hash = `#/page/${getLastPage() || 1}`
            }}
          >
            {t('app.mushaf')}
          </a>
          <a className="btn ghost" href="#/">
            {t('app.index')}
          </a>
          <button
            className="btn ghost lang-btn"
            onClick={toggleLang}
            title={t('app.langSwitchTitle')}
            aria-label={t('app.langSwitchTitle')}
          >
            🌐 {t('app.langSwitch')}
          </button>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  const { t, lang } = useI18n()
  const join = lang === 'ar' ? '، ' : ', '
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
      <HashRouter>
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
      </HashRouter>
    </I18nProvider>
  )
}
