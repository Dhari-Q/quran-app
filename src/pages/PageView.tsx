import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fromGlobal, globalAyahNumber, loadPages, loadQuran, loadSurahs } from '../lib/data'
import type { MushafPage, PagesData, QuranData, SurahMeta } from '../types'
import { ar, hasBasmalaBanner, isSajdah, stripBasmala } from '../lib/format'
import { AyahMedallion, Corner } from '../components/Ornaments'
import { TafsirPanel } from '../components/TafsirPanel'
import { AudioPlayer } from '../components/AudioPlayer'
import { copyAyah, shareAyah } from '../components/Toast'
import { karaokeText, wordToToken } from '../lib/karaoke'
import { getPrefs, setLastPage, setPrefs } from '../lib/store'

const MAX_PAGE = 604
const FONT_MIN = 1.4
const FONT_MAX = 3.2
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'

interface Sel {
  s: number
  a: number
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export default function PageView() {
  const { n } = useParams()
  const pageNum = clamp(Number(n) || 1, 1, MAX_PAGE)
  const navigate = useNavigate()

  const [quran, setQuran] = useState<QuranData | null>(null)
  const [surahs, setSurahs] = useState<SurahMeta[] | null>(null)
  const [pages, setPages] = useState<PagesData | null>(null)
  const [error, setError] = useState('')

  const prefs = useRef(getPrefs())
  const [reciter, setReciter] = useState(prefs.current.reciter)
  const [fontSize, setFontSize] = useState(prefs.current.fontSize)
  const [tafsirSlug, setTafsirSlug] = useState(prefs.current.tafsir)
  const [sel, setSel] = useState<Sel | null>(null)
  const [tafsirOpen, setTafsirOpen] = useState(false)
  const [playing, setPlaying] = useState<Sel | null>(null)
  const [audioOn, setAudioOn] = useState(false)
  const [autoPlay, setAutoPlay] = useState(false)
  const [wordW, setWordW] = useState<number | null>(null)
  const [jump, setJump] = useState(String(pageNum))
  /** إخفاء النص لاختبار الحفظ */
  const [hidden, setHidden] = useState(false)
  /** الآية المكشوفة يدوياً أثناء الإخفاء */
  const [revealed, setRevealed] = useState<string | null>(null)

  const toggleHidden = () => {
    setRevealed(null)
    setHidden((h) => !h)
  }

  useEffect(() => {
    let alive = true
    Promise.all([loadQuran(), loadSurahs(), loadPages()])
      .then(([q, s, p]) => {
        if (!alive) return
        setQuran(q)
        setSurahs(s)
        setPages(p)
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])

  const page: MushafPage | null = pages ? pages.pages[pageNum - 1] ?? null : null

  // تغيير الصفحة: حفظ الموضع + إغلاق التفسير والاختيار
  useEffect(() => {
    setLastPage(pageNum)
    setJump(String(pageNum))
    setSel(null)
    setTafsirOpen(false)
  }, [pageNum])

  const go = useCallback(
    (delta: number) => {
      const next = clamp(pageNum + delta, 1, MAX_PAGE)
      if (next !== pageNum) navigate(`/page/${next}`)
    },
    [pageNum, navigate],
  )

  // لوحة المفاتيح: يسار = التالية (اتجاه القراءة العربي)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (tafsirOpen) return
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        go(1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        go(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, tafsirOpen])

  // السحب باللمس: سحب لليسار = الصفحة التالية
  const touchX = useRef<number | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.changedTouches[0].clientX
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current == null) return
    const dx = e.changedTouches[0].clientX - touchX.current
    touchX.current = null
    if (Math.abs(dx) < 60 || tafsirOpen) return
    go(dx < 0 ? 1 : -1)
  }

  const openTafsir = useCallback((s: number, a: number) => {
    setSel({ s, a })
    setTafsirOpen(true)
  }, [])

  const navigateAyah = useCallback(
    (delta: number) => {
      setSel((cur) => {
        if (!cur || !quran) return cur
        const surah = quran.surahs[cur.s - 1]
        const next = clamp(cur.a + delta, 1, surah.numberOfAyahs)
        return { s: cur.s, a: next }
      })
    },
    [quran],
  )

  const playFrom = useCallback((s: number, a: number) => {
    setWordW(null)
    setPlaying({ s, a })
    setSel({ s, a })
    setAutoPlay(true)
    setAudioOn(true)
  }, [])

  const stepAudio = useCallback(
    (delta: number) => {
      if (!surahs || !playing) return
      setWordW(null)
      const g = globalAyahNumber(surahs[playing.s - 1], playing.a, surahs) + delta
      const next = fromGlobal(g, surahs)
      if (!next) {
        setAudioOn(false)
        return
      }
      setPlaying(next)
      setAutoPlay(true)
    },
    [surahs, playing],
  )

  const changeFont = (delta: number) => {
    setFontSize((f) => {
      const next = Math.round((f + delta) * 10) / 10
      const clamped = clamp(next, FONT_MIN, FONT_MAX)
      setPrefs({ fontSize: clamped })
      return clamped
    })
  }

  const submitJump = (e: React.FormEvent) => {
    e.preventDefault()
    const v = clamp(Number(jump) || 1, 1, MAX_PAGE)
    if (v !== pageNum) navigate(`/page/${v}`)
    else setJump(String(v))
  }

  const globalNum = useMemo(() => {
    if (!surahs || !playing) return null
    return globalAyahNumber(surahs[playing.s - 1], playing.a, surahs)
  }, [surahs, playing])

  const audioLabel = surahs && playing ? `${surahs[playing.s - 1].name} — ${ar(playing.a)}` : ''

  /* ------------------------------ بناء محتوى الصفحة ------------------------------ */
  const content = useMemo<ReactNode[]>(() => {
    if (!quran || !page) return []
    const out: ReactNode[] = []
    page.ayahs.forEach(([s, a], idx) => {
      // الترويسة والبسملة فقط عند بداية سورة حقيقية (آية ١)، لا عند متابعة الصفحة
      if (a === 1) {
        const meta = quran.surahs[s - 1]
        out.push(
          <Link
            className="page-surah"
            key={`h${s}-${idx}`}
            to={`/surah/${s}`}
            title={`عرض ${meta.name} بالآيات`}
          >
            <span className="name">{meta.name}</span>
            <span className="meta">{ar(meta.numberOfAyahs)} آية</span>
          </Link>,
        )
        if (hasBasmalaBanner(s)) {
          out.push(
            <div className="page-basmala" key={`b${s}-${idx}`}>
              {BASMALA}
            </div>,
          )
        }
      }
      const surah = quran.surahs[s - 1]
      const text = stripBasmala(surah.ayahs[a - 1].text, s, a)
      const isSel = sel?.s === s && sel?.a === a
      const isPlaying = playing?.s === s && playing?.a === a
      const karaoke = isPlaying && audioOn
      const tok = karaoke && wordW != null ? wordToToken(text, wordW) : null
      const veil = hidden && revealed !== `${s}:${a}`
      out.push(
        <span
          key={`${s}:${a}`}
          className={`ayah ${isSel ? 'active' : ''} ${isPlaying ? 'playing' : ''} ${
            veil ? 'veil' : ''
          }`}
          role="button"
          tabIndex={0}
          onClick={() => {
            if (veil) {
              setRevealed(`${s}:${a}`)
              return
            }
            openTafsir(s, a)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              if (veil) {
                setRevealed(`${s}:${a}`)
                return
              }
              openTafsir(s, a)
            }
          }}
        >
          {karaoke ? karaokeText(text, tok) : text}
          {isSajdah(s, a) && <span className="sajdah-mark" title="آية سجدة">۩</span>}
          <AyahMedallion n={a} uid={`${s}-${a}`} />
        </span>,
      )
    })
    return out
  }, [quran, page, sel, playing, audioOn, wordW, hidden, revealed, openTafsir])

  if (error) return <div className="container empty">تعذّر تحميل المصحف: {error}</div>
  if (!quran || !pages || !page)
    return (
      <div className="container loading">
        <div className="spinner" />
        جارٍ تحميل صفحات المصحف…
      </div>
    )

  const firstSurah = quran.surahs[page.ayahs[0][0] - 1]
  const selSurah = sel ? quran.surahs[sel.s - 1] : null
  const uniqueSurahs = [...new Set(page.ayahs.map(([s]) => s))]
  const pageNames = uniqueSurahs.map((s) => quran.surahs[s - 1].name).join('، ')

  return (
    <>
      <div className="reader-head">
        <div className="reader-head-inner">
          <Link className="btn ghost" to="/">
            ← الفهرس
          </Link>
          <span className="reader-title">
            صفحة {ar(pageNum)}
            <small>
              من ٦٠٤ · الجزء {ar(page.juz)}
            </small>
          </span>
          <span className="spacer" />
          <form className="page-jump" onSubmit={submitJump}>
            <input
              type="number"
              min={1}
              max={MAX_PAGE}
              value={jump}
              onChange={(e) => setJump(e.target.value)}
              aria-label="رقم الصفحة"
            />
            <button className="btn" type="submit">
              انتقال
            </button>
          </form>
          <div className="font-ctrl" role="group" aria-label="حجم الخط">
            <button onClick={() => changeFont(-0.2)} aria-label="تصغير الخط">
              أ−
            </button>
            <span>الخط</span>
            <button onClick={() => changeFont(0.2)} aria-label="تكبير الخط">
              +
            </button>
          </div>
          <button
            className="btn"
            onClick={() => playFrom(sel?.s ?? page.ayahs[0][0], sel?.a ?? page.ayahs[0][1])}
            title="تلاوة من هنا"
          >
            ▶ تلاوة
          </button>
          <Link className="btn ghost" to={`/surah/${firstSurah.number}`} title="عرض السورة بالآيات">
            📖 بالآيات
          </Link>
        </div>
      </div>

      <div className="container">
        <div
          className="page-sheet"
          style={{ fontSize: `${fontSize}rem` }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <Corner className="corner tl" />
          <Corner className="corner tr" />
          <Corner className="corner bl" />
          <Corner className="corner br" />

          <div className="page-anim" key={pageNum}>
            <div className="page-text">{content}</div>
          </div>

          <div className="page-foot">
            <span className="side">الجزء {ar(page.juz)}</span>
            <span className="num" aria-label={`صفحة ${pageNum}`}>
              {ar(pageNum)}
            </span>
            <span className="side">{pageNames}</span>
          </div>
        </div>

        <nav className="page-nav" aria-label="تنقل بين الصفحات">
          <button className="btn" onClick={() => go(-1)} disabled={pageNum <= 1}>
            → السابقة
          </button>
          <div className="page-nav-hint">اسحب أو استخدم أسهم لوحة المفاتيح ←→</div>
          <button className="btn gold" onClick={() => go(1)} disabled={pageNum >= MAX_PAGE}>
            التالية ←
          </button>
        </nav>

        {sel && selSurah && (
          <div className="sel-actions">
            <button className="btn gold" onClick={() => setTafsirOpen(true)}>
              فتح التفسير للآية {ar(sel.a)}
            </button>
            <button className="btn" onClick={() => playFrom(sel.s, sel.a)}>
              تشغيل تلاوة الآية {ar(sel.a)}
            </button>
            <button
              className="btn"
              onClick={() => copyAyah(selSurah.name, sel.a, selSurah.ayahs[sel.a - 1].text)}
              title="نسخ نص الآية مع مرجعها"
            >
              📋 نسخ الآية
            </button>
            <button
              className="btn"
              onClick={() => shareAyah(selSurah.name, sel.a, selSurah.ayahs[sel.a - 1].text)}
              title="مشاركة الآية"
            >
              ↗️ مشاركة
            </button>
          </div>
        )}
      </div>

      <TafsirPanel
        open={tafsirOpen}
        surah={selSurah}
        ayahN={sel?.a ?? null}
        slug={tafsirSlug}
        onSlugChange={(slug) => {
          setTafsirSlug(slug)
          setPrefs({ tafsir: slug })
        }}
        onClose={() => setTafsirOpen(false)}
        onNavigate={navigateAyah}
      />

      <AudioPlayer
        visible={audioOn}
        reciter={reciter}
        surah={playing?.s ?? null}
        ayah={playing?.a ?? null}
        globalNumber={globalNum}
        label={audioLabel}
        autoPlay={autoPlay}
        onReciterChange={(id) => {
          prefs.current = setPrefs({ reciter: id })
          setReciter(id)
        }}
        onNext={() => stepAudio(1)}
        onPrev={() => stepAudio(-1)}
        onClose={() => setAudioOn(false)}
        onWord={setWordW}
        hidden={hidden}
        onToggleHidden={toggleHidden}
      />
    </>
  )
}
