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
import './styles.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [pathname])
  return null
}

function Header() {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <a className="brand" href="#/">
          <span className="brand-mark">
            <BrandMark />
          </span>
          <span>
            <span className="brand-title">المصحف الشريف</span>
            <div className="brand-sub">تفاسير أهل السنة والجماعة</div>
          </span>
        </a>
        <div className="topbar-actions">
          <a className="btn ghost" href="#/search" title="البحث في نص القرآن">
            🔍 بحث
          </a>
          <a
            className="btn ghost"
            href={`#/page/${getLastPage() || 1}`}
            title="المصحف صفحة بصفحة"
            onClick={(e) => {
              e.preventDefault()
              window.location.hash = `#/page/${getLastPage() || 1}`
            }}
          >
            📖 المصحف
          </a>
          <a className="btn ghost" href="#/">
            الفهرس
          </a>
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer>
      النص القرآني برواية حفص عن عاصم · التفاسير:{' '}
      {TAFSIRS.map((t) => t.full).join('، ')}
      <br />
      صُنع <span className="heart"> ♥ </span> <b>لوجه الله</b> — صدقة جارية · Made for the sake of Allah
      <br />
      مفتوح المصدر ومرحّب بمطوّري المسلمين للمساهمة فيه ·{' '}
      <a href="https://github.com/dhariq/quran-app" target="_blank" rel="noreferrer">
        github.com/dhariq/quran-app
      </a>
    </footer>
  )
}

export default function App() {
  return (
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
  )
}
