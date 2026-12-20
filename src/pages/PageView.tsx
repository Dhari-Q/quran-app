import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fromGlobal, globalAyahNumber, loadPages, loadQuran, loadSurahs } from '../lib/data'
import type { MushafPage, PagesData, QuranData, SurahMeta } from '../types'
import { ar, hasBasmalaBanner, isSajdah, stripBasmala } from '../lib/format'
import { AyahMedallion, Corner } from '../components/Ornaments'
import { TafsirPanel } from '../components/TafsirPanel'
import { AudioPlayer } from '../components/AudioPlayer'
import { OptionsMenu } from '../components/OptionsMenu'
import { copyAyah, shareAyah, toast } from '../components/Toast'
import { shareAyahCard } from '../lib/ayahCard'
import { karaokeText, wordToToken } from '../lib/karaoke'
import { getPrefs, setLastPage, setPrefs } from '../lib/store'
import { useI18n } from '../i18n/core'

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
  const { t, dir } = useI18n()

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
    document.title = t('app.pageDocTitle', { n: ar(pageNum) })
  }, [pageNum, t])

  const go = useCallback(
    (delta: number) => {
      const next = clamp(pageNum + delta, 1, MAX_PAGE)
      if (next !== pageNum) navigate(`/page/${next}`)
    },
    [pageNum, navigate],
  )

  // لوحة المفاتيح: يتبع اتجاه الواجهة (عربي: يسار = التالية · إنجليزي: يمين = التالية)
  useEffect(() => {
    const fwd = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight'
    const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft'
    const onKey = (e: KeyboardEvent) => {
      if (tafsirOpen) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      if (e.key === fwd) {
        e.preventDefault()
        go(1)
      } else if (e.key === back) {
        e.preventDefault()
        go(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, tafsirOpen, dir])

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
    // اتجاه السحب يعكس مع اتجاه الواجهة
    go((dx < 0) === (dir === 'rtl') ? 1 : -1)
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

  const audioLabel =
    surahs && playing
      ? `${dir === 'rtl' ? surahs[playing.s - 1].name : surahs[playing.s - 1].englishName} — ${ar(playing.a)}`
      : ''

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
            title={t('page.viewSurahByAyahs', { name: meta.name })}
          >
            <span className="name">{meta.name}</span>
            <span className="meta">{t('page.ayahCount', { n: ar(meta.numberOfAyahs) })}</span>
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
          {isSajdah(s, a) && <span className="sajdah-mark" title={t('reader.sajdahTitle')}>۩</span>}
          <AyahMedallion n={a} uid={`${s}-${a}`} />
        </span>,
      )
    })
    return out
  }, [quran, page, sel, playing, audioOn, wordW, hidden, revealed, openTafsir, t])

  if (error) return <div className="container empty">{t('reader.loadError', { error })}</div>
  if (!quran || !pages || !page)
    return (
      <div className="container loading">
        <div className="spinner" />
        {t('page.loading')}
      </div>
    )

  const firstSurah = quran.surahs[page.ayahs[0][0] - 1]
  const selSurah = sel ? quran.surahs[sel.s - 1] : null
  const uniqueSurahs = [...new Set(page.ayahs.map(([s]) => s))]
  const pageNames = uniqueSurahs
    .map((s) => quran.surahs[s - 1].name)
    .join(dir === 'rtl' ? '، ' : ', ')

  return (
    <>
      <div className="reader-head">
        <div className="reader-head-inner">
          <Link className="btn ghost" to="/">
            ← {t('app.index')}
          </Link>
          <span className="reader-title">
            {t('page.pageN', { n: ar(pageNum) })}
            <small>{t('page.pageOfTotal', { n: ar(page.juz) })}</small>
          </span>
          <span className="spacer" />
          <OptionsMenu label={t('app.menu')}>
            {(close) => (
              <>
                <form
                  className="page-jump menu-jump"
                  onSubmit={(e) => {
                    submitJump(e)
                    close()
                  }}
                >
                  <input
                    type="number"
                    min={1}
                    max={MAX_PAGE}
                    value={jump}
                    onChange={(e) => setJump(e.target.value)}
                    aria-label={t('page.pageNumberLabel')}
                    placeholder={t('page.pageNumberLabel')}
                  />
                  <button className="btn" type="submit">
                    {t('page.go')}
                  </button>
                </form>
                <div className="font-ctrl menu-font" role="group" aria-label={t('reader.fontGroupLabel')}>
                  <button
                    onClick={() => changeFont(-0.2)}
                    aria-label={t('reader.fontSmaller')}
                    title={t('reader.fontSmaller')}
                  >
                    {t('reader.fontMinus')}
                  </button>
                  <span>{t('reader.fontLabel')}</span>
                  <button
                    onClick={() => changeFont(0.2)}
                    aria-label={t('reader.fontLarger')}
                    title={t('reader.fontLarger')}
                  >
                    +
                  </button>
                </div>
                <button
                  className="btn ghost menu-item"
                  onClick={() => {
                    playFrom(sel?.s ?? page.ayahs[0][0], sel?.a ?? page.ayahs[0][1])
                    close()
                  }}
                  title={t('page.reciteFromHere')}
                >
                  {t('reader.recite')}
                </button>
                <Link
                  className="btn ghost menu-item"
                  to={`/surah/${firstSurah.number}`}
                  title={t('page.viewSurahByAyahs', { name: firstSurah.name })}
                  onClick={close}
                >
                  {t('page.byAyahs')}
                </Link>
              </>
            )}
          </OptionsMenu>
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
            <span className="side">{t('page.juz', { n: ar(page.juz) })}</span>
            <span className="num" aria-label={t('page.pageN', { n: pageNum })}>
              {ar(pageNum)}
            </span>
            <span className="side">{pageNames}</span>
          </div>
        </div>

        <nav className="page-nav" aria-label={t('page.navLabel')}>
          <button className="btn" onClick={() => go(-1)} disabled={pageNum <= 1}>
            {t('page.prev')}
          </button>
          <div className="page-nav-hint">{t('page.navHint')}</div>
          <button className="btn gold" onClick={() => go(1)} disabled={pageNum >= MAX_PAGE}>
            {t('page.next')}
          </button>
        </nav>

        {sel && selSurah && (
          <div className="sel-actions">
            <button className="btn gold" onClick={() => setTafsirOpen(true)}>
              {t('reader.openTafsirFor', { n: ar(sel.a) })}
            </button>
            <button className="btn" onClick={() => playFrom(sel.s, sel.a)}>
              {t('reader.playAyah', { n: ar(sel.a) })}
            </button>
            <button
              className="btn"
              onClick={() => copyAyah(selSurah.number, selSurah.name, sel.a, selSurah.ayahs[sel.a - 1].text)}
              title={t('reader.copyTitle')}
            >
              {t('reader.copyAyah')}
            </button>
            <button
              className="btn"
              onClick={() => shareAyah(selSurah.number, selSurah.name, sel.a, selSurah.ayahs[sel.a - 1].text)}
              title={t('reader.shareTitle')}
            >
              {t('reader.share')}
            </button>
            <button
              className="btn"
              onClick={async () => {
                const res = await shareAyahCard({
                  surahName: selSurah.name,
                  surahNumber: selSurah.number,
                  ayahN: sel.a,
                  text: selSurah.ayahs[sel.a - 1].text,
                })
                if (res === 'downloaded') toast(t('toast.imageDone'))
                if (res === 'failed') toast(t('toast.imageFailed'))
              }}
              title={t('reader.imageTitle')}
            >
              {t('reader.image')}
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
