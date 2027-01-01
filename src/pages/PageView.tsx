import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { fromGlobal, globalAyahNumber, loadPages, loadQuran, loadSurahs, loadTranslation } from '../lib/data'
import type { MushafPage, PagesData, QuranData, SurahMeta, TranslationData } from '../types'
import { ar, hasBasmalaBanner, isSajdah, stripBasmala } from '../lib/format'
import { AyahMedallion, Corner } from '../components/Ornaments'
import { TafsirPanel } from '../components/TafsirPanel'
import { AudioPlayer } from '../components/AudioPlayer'
import { OptionsMenu } from '../components/OptionsMenu'
import { LanguageMenu } from '../components/LanguageMenu'
import { Arrow, Icon } from '../components/Icon'
import { copyAyah, shareAyah, toast } from '../components/Toast'
import { shareAyahCard } from '../lib/ayahCard'
import { NoteDialog } from '../components/NoteDialog'
import { karaokeText, nextHideMode, renderWords, wordToToken, type HideMode } from '../lib/karaoke'
import {
  BOOKMARK_LIMIT,
  getBookmarks,
  getPrefs,
  getNotes,
  logWirdPage,
  setLastPage,
  setPrefs,
  toggleBookmark,
} from '../lib/store'
import { TRANSLATIONS, getTranslation } from '../lib/translations'
import { useFocusMode } from '../lib/focusMode'
import { useI18n } from '../i18n/core'
import type { DictKey } from '../i18n/dict'

const MAX_PAGE = 604
const FONT_MIN = 1.4
const FONT_MAX = 3.2
const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ'

const HIDE_KEYS: Record<HideMode, DictKey> = {
  0: 'reader.hideWordsOff',
  1: 'reader.hideWordsLight',
  2: 'reader.hideWordsHeavy',
  3: 'reader.hideWordsAll',
}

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
  /** ترجمة معاني القرآن المختارة (slug) أو '' = بدون */
  const [translation, setTranslation] = useState(() =>
    getTranslation(prefs.current.translation) ? prefs.current.translation : '',
  )
  const [transData, setTransData] = useState<TranslationData | null>(null)
  const [transState, setTransState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const transDef = getTranslation(translation)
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
  /** إخفاء كلمات متفرقة لاختبار الحفظ: 0 متوقف · 1 خفيف · 2 كثيف */
  const [hideWords, setHideWords] = useState<HideMode>(0)
  /** الكلمات المكشوفة يدوياً (مفتاح: سورة:آية:فهرس) */
  const [revealedWords, setRevealedWords] = useState<Set<string>>(() => new Set())
  /** نافذة تحرير الملاحظة الشخصية */
  const [noteOpen, setNoteOpen] = useState(false)
  const [notes, setNotes] = useState(() => getNotes())
  const [bookmarks, setBookmarks] = useState(() => getBookmarks())

  useFocusMode(tafsirOpen || noteOpen)

  const noteKeys = useMemo(() => new Set(notes.map((n) => `${n.surah}:${n.ayah}`)), [notes])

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

  const page: MushafPage | null = pages ? (pages.pages[pageNum - 1] ?? null) : null

  // تحميل الترجمة المختارة عند تفعيلها فقط
  useEffect(() => {
    if (!translation) {
      setTransData(null)
      setTransState('idle')
      return
    }
    let alive = true
    setTransState('loading')
    loadTranslation(translation)
      .then((d) => {
        if (!alive) return
        setTransData(d)
        setTransState('ready')
      })
      .catch(() => {
        if (!alive) return
        setTransData(null)
        setTransState('error')
      })
    return () => {
      alive = false
    }
  }, [translation])

  const changeTranslation = (slug: string) => {
    const valid = getTranslation(slug) ? slug : ''
    setTranslation(valid)
    setPrefs({ translation: valid })
  }

  // تغيير الصفحة: حفظ الموضع + تسجيلها في الورد اليومي + إغلاق التفسير والاختيار
  useEffect(() => {
    setLastPage(pageNum)
    logWirdPage(pageNum)
    setJump(String(pageNum))
    setSel(null)
    setTafsirOpen(false)
    setNoteOpen(false)
    setRevealedWords(new Set())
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
    go(dx < 0 === (dir === 'rtl') ? 1 : -1)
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

  const isBookmarked = (s: number, a: number) => bookmarks.some((b) => b.surah === s && b.ayah === a)

  const toggleBookmarkAt = (s: number, a: number) => {
    const replacesOldest = !isBookmarked(s, a) && bookmarks.length >= BOOKMARK_LIMIT
    setBookmarks(toggleBookmark(s, a))
    if (replacesOldest) toast(t('bookmarks.limitReached'))
  }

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
      const hasNote = noteKeys.has(`${s}:${a}`)
      const seed = `${s}:${a}`
      out.push(
        <span
          key={`${s}:${a}`}
          className={`ayah ${isSel ? 'active' : ''} ${isPlaying ? 'playing' : ''} ${veil ? 'veil' : ''}`}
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
          {hideWords > 0
            ? renderWords(text, karaoke ? wordW : null, {
                seed,
                hideMode: hideWords,
                isRevealed: (i) => revealedWords.has(`${seed}:${i}`),
                onReveal: (i) =>
                  setRevealedWords((prev) => {
                    const next = new Set(prev)
                    next.add(`${seed}:${i}`)
                    return next
                  }),
              })
            : karaoke
              ? karaokeText(text, tok)
              : text}
          {isSajdah(s, a) && (
            <span className="sajdah-mark" title={t('reader.sajdahTitle')}>
              ۩
            </span>
          )}
          {hasNote && <span className="note-dot" title={t('reader.noteHas')} aria-label={t('reader.noteHas')} />}
          <AyahMedallion n={a} uid={`${s}-${a}`} label={t('reader.ayahN', { n: ar(a) })} />
        </span>,
      )
    })
    return out
  }, [quran, page, sel, playing, audioOn, wordW, hidden, revealed, hideWords, revealedWords, noteKeys, openTafsir, t])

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
  const pageNames = uniqueSurahs.map((s) => quran.surahs[s - 1].name).join(dir === 'rtl' ? '، ' : ', ')
  const showTrans = Boolean(transDef && transState === 'ready' && transData && hideWords === 0 && !hidden)

  return (
    <>
      <div className="reader-head">
        <div className="reader-head-inner">
          <Link className="btn ghost reader-back" to="/" aria-label={t('app.index')} title={t('app.index')}>
            <Arrow dir="back" size={16} />
            <span className="back-label">{t('app.index')}</span>
          </Link>
          <span className="reader-title">
            {t('page.pageN', { n: ar(pageNum) })}
            <small>
              <span className="reader-juz">{t('page.pageOfTotal', { n: ar(page.juz) })}</span>
            </small>
          </span>
          <span className="spacer" />
          <LanguageMenu />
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
                <Link className="btn ghost menu-item" to="/juz" title={t('app.juzIndexTitle')} onClick={close}>
                  <Icon name="layers" size={16} />
                  <span>{t('app.juzIndex')}</span>
                </Link>
                <div className="font-ctrl menu-font" role="group" aria-label={t('reader.fontGroupLabel')}>
                  <button
                    onClick={() => changeFont(-0.2)}
                    aria-label={t('reader.fontSmaller')}
                    title={t('reader.fontSmaller')}
                  >
                    <Icon name="minus" size={15} />
                  </button>
                  <span>{t('reader.fontLabel')}</span>
                  <button
                    onClick={() => changeFont(0.2)}
                    aria-label={t('reader.fontLarger')}
                    title={t('reader.fontLarger')}
                  >
                    <Icon name="plus" size={15} />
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
                  <Icon name="headphones" size={16} />
                  <span>{t('reader.recite')}</span>
                </button>
                <button
                  className={`btn ghost menu-item ${hideWords > 0 ? 'gold' : ''}`}
                  onClick={() => {
                    setHideWords((m) => nextHideMode(m))
                    setRevealedWords(new Set())
                  }}
                  title={t('reader.hideWordsTitle')}
                >
                  <Icon name="eyeOff" size={16} />
                  <span>{t('reader.hideWordsState', { state: t(HIDE_KEYS[hideWords]) })}</span>
                </button>
                <label className="menu-field">
                  <span>{t('reader.translationLabel')}</span>
                  <select
                    value={translation}
                    onChange={(e) => {
                      changeTranslation(e.target.value)
                      close()
                    }}
                    aria-label={t('reader.translationLabel')}
                  >
                    <option value="">{t('reader.translationOff')}</option>
                    {TRANSLATIONS.map((tr) => (
                      <option key={tr.slug} value={tr.slug}>
                        {tr.label} — {tr.author}
                      </option>
                    ))}
                  </select>
                </label>
                <Link
                  className="btn ghost menu-item"
                  to={`/surah/${firstSurah.number}`}
                  title={t('page.viewSurahByAyahs', { name: firstSurah.name })}
                  onClick={close}
                >
                  <Icon name="bookOpen" size={16} />
                  <span>{t('page.byAyahs')}</span>
                </Link>
              </>
            )}
          </OptionsMenu>
        </div>
        <div
          className="read-progress"
          role="progressbar"
          aria-label={t('page.pageN', { n: ar(pageNum) })}
          aria-valuemin={1}
          aria-valuemax={MAX_PAGE}
          aria-valuenow={pageNum}
        >
          <i style={{ width: `${Math.round((pageNum / MAX_PAGE) * 100)}%` }} />
        </div>
      </div>

      <div className="container">
        {hideWords > 0 && (
          <div className="hide-hint">
            <Icon name="eyeOff" size={15} /> {t('reader.hideWordsHint')}
          </div>
        )}
        {transDef && transState === 'loading' && (
          <div className="hide-hint">
            <Icon name="loader" size={15} className="spin" /> {t('reader.translationLoading')}
          </div>
        )}
        {transDef && transState === 'error' && (
          <div className="hide-hint">
            <Icon name="warning" size={15} /> {t('reader.translationError')}
          </div>
        )}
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

        {showTrans && transDef && transData && (
          <section className="trans-page" aria-label={t('reader.translationLabel')}>
            <div className="trans-head">
              {t('reader.translationLabel')} · {transDef.label} — {transDef.author}
            </div>
            <div className="trans-note">{t('reader.translationNote')}</div>
            {page.ayahs.map(([s, a]) => {
              const txt = transData[String(s)]?.[a - 1]
              if (!txt) return null
              return (
                <div className="trans-row" key={`${s}:${a}`}>
                  <div className="trans-ref">
                    {quran.surahs[s - 1].name} — {t('home.ayahOf', { n: ar(a) })}
                  </div>
                  <p className="trans-text" dir={transDef.dir} lang={transDef.code}>
                    {txt}
                  </p>
                </div>
              )
            })}
          </section>
        )}

        <nav className="page-nav" aria-label={t('page.navLabel')}>
          <button className="btn" onClick={() => go(-1)} disabled={pageNum <= 1}>
            <Arrow dir="back" size={15} />
            <span>{t('page.prev')}</span>
          </button>
          <div className="page-nav-hint">{t('page.navHint')}</div>
          <button className="btn gold" onClick={() => go(1)} disabled={pageNum >= MAX_PAGE}>
            <span>{t('page.next')}</span>
            <Arrow dir="forward" size={15} />
          </button>
        </nav>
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
        actions={
          sel && selSurah
            ? {
                onPlay: () => playFrom(sel.s, sel.a),
                onCopy: () => copyAyah(selSurah.number, selSurah.name, sel.a, selSurah.ayahs[sel.a - 1].text),
                onShare: () => shareAyah(selSurah.number, selSurah.name, sel.a, selSurah.ayahs[sel.a - 1].text),
                onImage: async () => {
                  const trText = showTrans && transData ? transData[String(sel.s)]?.[sel.a - 1] : undefined
                  const res = await shareAyahCard({
                    surahName: selSurah.name,
                    surahNumber: selSurah.number,
                    ayahN: sel.a,
                    text: selSurah.ayahs[sel.a - 1].text,
                    translation:
                      trText && transDef
                        ? {
                            text: trText,
                            dir: transDef.dir,
                            lang: transDef.code,
                            label: transDef.label,
                            author: transDef.author,
                          }
                        : null,
                  })
                  if (res === 'downloaded') toast(t('toast.imageDone'))
                  if (res === 'failed') toast(t('toast.imageFailed'))
                },
                onNote: () => setNoteOpen(true),
                noteHas: noteKeys.has(`${sel.s}:${sel.a}`),
                isBookmarked: isBookmarked(sel.s, sel.a),
                onToggleBookmark: () => toggleBookmarkAt(sel.s, sel.a),
              }
            : undefined
        }
      />

      <NoteDialog
        open={noteOpen}
        surahNumber={selSurah?.number ?? null}
        ayahN={sel?.a ?? null}
        ayahText={selSurah && sel ? (selSurah.ayahs[sel.a - 1]?.text ?? '') : ''}
        onClose={() => setNoteOpen(false)}
        onChanged={() => setNotes(getNotes())}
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
        onJumpTo={(a) => {
          if (!playing) return
          setWordW(null)
          setPlaying({ s: playing.s, a })
          setAutoPlay(true)
        }}
        hidden={hidden}
        onToggleHidden={toggleHidden}
      />
    </>
  )
}
