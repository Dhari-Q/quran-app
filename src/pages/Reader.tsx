import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { globalAyahNumber, loadPages, loadQuran, loadSurahs, loadTranslation } from '../lib/data'
import type { PagesData, QuranData, SurahMeta, TranslationData } from '../types'
import { ar, hasBasmalaBanner, isSajdah, stripBasmala } from '../lib/format'
import { Corner, AyahMedallion } from '../components/Ornaments'
import { TafsirPanel } from '../components/TafsirPanel'
import { AudioPlayer } from '../components/AudioPlayer'
import { OptionsMenu } from '../components/OptionsMenu'
import { LanguageMenu } from '../components/LanguageMenu'
import { Arrow, Icon } from '../components/Icon'
import { copyAyah, shareAyah, toast } from '../components/Toast'
import { shareAyahCard } from '../lib/ayahCard'
import { NoteDialog } from '../components/NoteDialog'
import { karaokeText, nextHideMode, renderWords, wordToToken, type HideMode } from '../lib/karaoke'
import { BOOKMARK_LIMIT, getPrefs, setLastRead, setPrefs, getBookmarks, toggleBookmark, getNotes } from '../lib/store'
import { TRANSLATIONS, getTranslation } from '../lib/translations'
import { useFocusMode } from '../lib/focusMode'
import { useI18n } from '../i18n/core'
import type { DictKey } from '../i18n/dict'

const FONT_MIN = 1.4
const FONT_MAX = 3.2

const HIDE_KEYS: Record<HideMode, DictKey> = {
  0: 'reader.hideWordsOff',
  1: 'reader.hideWordsLight',
  2: 'reader.hideWordsHeavy',
  3: 'reader.hideWordsAll',
}

export default function Reader() {
  const { n } = useParams()
  const num = Math.min(114, Math.max(1, Number(n) || 1))
  const [params] = useSearchParams()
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
  const [selected, setSelected] = useState<number | null>(null)
  const [tafsirOpen, setTafsirOpen] = useState(false)
  const [audioOn, setAudioOn] = useState(false)
  const [currentAyah, setCurrentAyah] = useState<number | null>(null)
  const [autoPlay, setAutoPlay] = useState(false)
  const [bookmarks, setBookmarks] = useState(getBookmarks())
  const [wordW, setWordW] = useState<number | null>(null)
  /** إخفاء النص لاختبار الحفظ */
  const [hidden, setHidden] = useState(false)
  /** الآية المكشوفة يدوياً أثناء الإخفاء */
  const [revealed, setRevealed] = useState<number | null>(null)
  /** إخفاء كلمات متفرقة لاختبار الحفظ: 0 متوقف · 1 خفيف · 2 كثيف */
  const [hideWords, setHideWords] = useState<HideMode>(0)
  /** الكلمات المكشوفة يدوياً (مفتاح: سورة:آية:فهرس) */
  const [revealedWords, setRevealedWords] = useState<Set<string>>(() => new Set())
  /** نافذة تحرير الملاحظة الشخصية */
  const [noteOpen, setNoteOpen] = useState(false)
  const [notes, setNotes] = useState(() => getNotes())

  useFocusMode(tafsirOpen || noteOpen)

  const noteKeys = useMemo(() => new Set(notes.map((n) => `${n.surah}:${n.ayah}`)), [notes])

  const toggleHidden = () => {
    setRevealed(null)
    setHidden((h) => !h)
  }

  const bodyRef = useRef<HTMLDivElement>(null)
  const shouldScroll = useRef(false)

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

  const surah = quran?.surahs[num - 1] ?? null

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

  const linkHandled = useRef(false)

  // تغيير السورة: إعادة الضبط
  useEffect(() => {
    linkHandled.current = false
    setSelected(null)
    setTafsirOpen(false)
    setNoteOpen(false)
    setRevealedWords(new Set())
    setCurrentAyah(null)
    setAudioOn(false)
    window.scrollTo({ top: 0 })
  }, [num])

  // رابط مباشر لآية (?a=255): يُطبَّق عند وصول بيانات السورة (أول تحميل أو تغيير سورة)
  useEffect(() => {
    if (!surah || linkHandled.current) return
    linkHandled.current = true
    const a = Number(params.get('a'))
    const wantTafsir = params.get('tafsir') === '1'
    const trSlug = params.get('translation')
    if (trSlug && getTranslation(trSlug)) {
      setTranslation(trSlug)
      setPrefs({ translation: trSlug })
    }
    if (a && a >= 1 && a <= surah.numberOfAyahs) {
      shouldScroll.current = true
      setSelected(a)
      if (wantTafsir) setTafsirOpen(true)
    } else if (wantTafsir) {
      // رابط بحث في التفسير قد يأتي بلا رقم آية → افتح التفسير من أول السورة
      setSelected(1)
      setTafsirOpen(true)
    }
  }, [surah, params])

  // حفظ آخر موضع قراءة
  useEffect(() => {
    if (surah) setLastRead(surah.number, selected ?? 1)
  }, [surah, selected])

  // عنوان الصفحة (يفيد التاريخ والتبويب) — اسم السورة يبقى عربياً
  useEffect(() => {
    if (surah) document.title = t('app.surahDocTitle', { name: surah.name })
  }, [surah, t])

  // التمرير إلى الآية المختارة عند طلبها من الرابط
  useEffect(() => {
    if (!shouldScroll.current || !selected) return
    const el = bodyRef.current?.querySelector(`[data-ayah="${selected}"]`)
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    shouldScroll.current = false
  }, [selected, quran])

  const openTafsir = useCallback((ayahN: number) => {
    setSelected(ayahN)
    setTafsirOpen(true)
  }, [])

  const navigateAyah = useCallback(
    (delta: number) => {
      setSelected((cur) => {
        if (!surah) return cur
        const base = cur ?? 1
        const next = Math.min(surah.numberOfAyahs, Math.max(1, base + delta))
        return next
      })
    },
    [surah],
  )

  const playFrom = useCallback((ayahN: number) => {
    setWordW(null)
    setCurrentAyah(ayahN)
    setSelected(ayahN)
    setAutoPlay(true)
    setAudioOn(true)
  }, [])

  const stepAudio = useCallback(
    (delta: number) => {
      setWordW(null)
      setCurrentAyah((cur) => {
        if (!surah) return cur
        const base = cur ?? selected ?? 1
        const next = base + delta
        if (next < 1) return 1
        if (next > surah.numberOfAyahs) {
          setAudioOn(false)
          return cur
        }
        return next
      })
      setAutoPlay(true)
    },
    [surah, selected],
  )

  const changeFont = (delta: number) => {
    setFontSize((f) => {
      const next = Math.round((f + delta) * 10) / 10
      const clamped = Math.min(FONT_MAX, Math.max(FONT_MIN, next))
      setPrefs({ fontSize: clamped })
      return clamped
    })
  }

  const changeTafsir = (slug: string) => {
    setTafsirSlug(slug)
    setPrefs({ tafsir: slug })
  }

  const changeTranslation = (slug: string) => {
    const valid = getTranslation(slug) ? slug : ''
    setTranslation(valid)
    setPrefs({ translation: valid })
  }

  const changeReciter = (id: string) => {
    prefs.current = setPrefs({ reciter: id })
    setReciter(id)
  }

  const isBookmarked = selected != null && bookmarks.some((b) => b.surah === num && b.ayah === selected)

  const toggleBookmarkSelected = useCallback(() => {
    if (selected == null) return
    const replacesOldest =
      !bookmarks.some((b) => b.surah === num && b.ayah === selected) && bookmarks.length >= BOOKMARK_LIMIT
    setBookmarks(toggleBookmark(num, selected))
    if (replacesOldest) toast(t('bookmarks.limitReached'))
  }, [bookmarks, num, selected, t])

  const globalNum = useMemo(() => {
    if (!surahs || !surah || !currentAyah) return null
    const meta = surahs[num - 1]
    return globalAyahNumber(meta, currentAyah, surahs)
  }, [surahs, surah, currentAyah, num])

  // رقم الجزء للآية المختارة (أو أول السورة)
  const juz = useMemo(() => {
    if (!pages) return 0
    const idx = pages.pages.findIndex((p) => p.ayahs.some(([s, a]) => s === num && a === (selected ?? 1)))
    return idx >= 0 ? idx + 1 : 0
  }, [pages, num, selected])

  const audioLabel =
    surah && currentAyah ? `${dir === 'rtl' ? surah.name : surah.englishName} — ${ar(currentAyah)}` : ''

  if (error) return <div className="container empty">{t('reader.loadError', { error })}</div>
  if (!quran || !surah)
    return (
      <div className="container loading">
        <div className="spinner" />
        {t('reader.loading')}
      </div>
    )

  const prevNum = num > 1 ? num - 1 : null
  const nextNum = num < 114 ? num + 1 : null
  const revelation = surah.revelationType === 'Medinan' ? t('reader.revelationMedinan') : t('reader.revelationMeccan')
  const showTrans = Boolean(transDef && transState === 'ready' && transData && hideWords === 0 && !hidden)
  const hereBookmarks = bookmarks.filter((b) => b.surah === num)
  const progressPct = selected ? Math.min(100, Math.round((selected / surah.numberOfAyahs) * 100)) : 0

  return (
    <>
      <div className="reader-head">
        <div className="reader-head-inner">
          <Link className="btn ghost reader-back" to="/" aria-label={t('app.index')} title={t('app.index')}>
            <Arrow dir="back" size={16} />
            <span className="back-label">{t('app.index')}</span>
          </Link>
          <span className="reader-title">
            {dir === 'rtl' ? surah.name : surah.englishName}
            <small>
              {juz > 0 && <span className="reader-juz">{t('page.juz', { n: ar(juz) })} · </span>}
              {t('page.ayahCount', { n: ar(surah.numberOfAyahs) })} · {revelation}
            </small>
          </span>
          <span className="spacer" />
          <nav className="reader-surah-nav" aria-label={t('reader.surahNavLabel')}>
            {prevNum ? (
              <Link
                className="btn ghost icon-btn reader-nav-btn"
                to={`/surah/${prevNum}`}
                aria-label={`${t('reader.surahPrev')}: ${quran.surahs[prevNum - 1].name}`}
                title={`${t('reader.surahPrev')}: ${quran.surahs[prevNum - 1].name}`}
              >
                <Arrow dir="back" size={16} />
              </Link>
            ) : (
              <span className="reader-nav-btn disabled" aria-hidden="true">
                <Arrow dir="back" size={16} />
              </span>
            )}
            {nextNum ? (
              <Link
                className="btn ghost icon-btn reader-nav-btn"
                to={`/surah/${nextNum}`}
                aria-label={`${t('reader.surahNext')}: ${quran.surahs[nextNum - 1].name}`}
                title={`${t('reader.surahNext')}: ${quran.surahs[nextNum - 1].name}`}
              >
                <Arrow dir="forward" size={16} />
              </Link>
            ) : (
              <span className="reader-nav-btn disabled" aria-hidden="true">
                <Arrow dir="forward" size={16} />
              </span>
            )}
          </nav>
          <LanguageMenu />
          <OptionsMenu label={t('app.menu')}>
            {(close) => (
              <>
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
                  className={`btn ghost menu-item ${selected && isBookmarked ? 'gold' : ''}`}
                  onClick={() => {
                    toggleBookmarkSelected()
                    close()
                  }}
                  disabled={selected == null}
                  title={selected == null ? t('reader.bookmarkPickFirst') : t('reader.bookmarkSave')}
                >
                  <Icon name="bookmark" size={16} />
                  <span>{isBookmarked ? t('reader.bookmarkSaved') : t('reader.bookmark')}</span>
                </button>
                <button
                  className="btn ghost menu-item"
                  onClick={() => {
                    if (selected == null) {
                      openTafsir(1)
                    } else {
                      setTafsirOpen(true)
                    }
                    close()
                  }}
                >
                  <Icon name="bookOpen" size={16} />
                  <span>{t('reader.tafsir')}</span>
                </button>
                <button
                  className="btn ghost menu-item"
                  onClick={() => {
                    playFrom(selected ?? 1)
                    close()
                  }}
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
              </>
            )}
          </OptionsMenu>
        </div>
        <div
          className="read-progress"
          role="progressbar"
          aria-label={t('reader.progressLabel')}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPct}
        >
          <i style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      <div className="container">
        <header className="surah-banner">
          <Corner className="corner tl" />
          <Corner className="corner tr" />
          <Corner className="corner bl" />
          <Corner className="corner br" />
          <h2>{surah.name}</h2>
          <div className="sub">
            {surah.englishName} — {surah.englishNameTranslation} · {t('page.ayahCount', { n: ar(surah.numberOfAyahs) })}{' '}
            · {revelation}
          </div>
          {hasBasmalaBanner(num) && <div className="bismillah">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>}
        </header>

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
          className={`mushaf ${showTrans ? 'translating' : ''}`}
          ref={bodyRef}
          style={{ fontSize: `${fontSize}rem` }}
          onClick={(e) => {
            const target = e.target as HTMLElement
            const el = target.closest('[data-ayah]') as HTMLElement | null
            if (el) openTafsir(Number(el.dataset.ayah))
          }}
        >
          {surah.ayahs.map((a) => {
            const text = stripBasmala(a.text, num, a.n)
            const isPlayingAyah = audioOn && currentAyah === a.n
            const tok = isPlayingAyah && wordW != null ? wordToToken(text, wordW) : null
            const hasNote = noteKeys.has(`${num}:${a.n}`)
            const seed = `${num}:${a.n}`
            return (
              <span
                key={a.n}
                data-ayah={a.n}
                className={`ayah ${selected === a.n ? 'active' : ''} ${
                  isPlayingAyah ? 'playing' : ''
                } ${hidden && revealed !== a.n ? 'veil' : ''}`}
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation()
                  if (hidden && revealed !== a.n) {
                    setRevealed(a.n)
                    return
                  }
                  openTafsir(a.n)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    if (hidden && revealed !== a.n) {
                      setRevealed(a.n)
                      return
                    }
                    openTafsir(a.n)
                  }
                }}
              >
                {hideWords > 0
                  ? renderWords(text, isPlayingAyah ? wordW : null, {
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
                  : isPlayingAyah
                    ? karaokeText(text, tok)
                    : text}
                {showTrans &&
                  transDef &&
                  (() => {
                    const trText = transData?.[String(num)]?.[a.n - 1] ?? ''
                    return trText ? (
                      <span className="ayah-trans" dir={transDef.dir} lang={transDef.code}>
                        {trText}
                      </span>
                    ) : null
                  })()}
                {isSajdah(num, a.n) && (
                  <span className="sajdah-mark" title={t('reader.sajdahTitle')}>
                    ۩
                  </span>
                )}
                {hasNote && <span className="note-dot" title={t('reader.noteHas')} aria-label={t('reader.noteHas')} />}
                <AyahMedallion n={a.n} label={t('reader.ayahN', { n: ar(a.n) })} />
              </span>
            )
          })}
        </div>

        <nav className="surah-bottom-nav" aria-label={t('reader.surahNavLabel')}>
          {prevNum ? (
            <Link className="btn" to={`/surah/${prevNum}`}>
              <Arrow dir="back" size={15} />
              <span>{quran.surahs[prevNum - 1].name}</span>
            </Link>
          ) : (
            <span />
          )}
          <button className="btn gold" onClick={() => playFrom(1)}>
            <Icon name="play" size={15} />
            <span>{t('reader.playWholeSurah')}</span>
          </button>
          {nextNum ? (
            <Link className="btn" to={`/surah/${nextNum}`}>
              <span>{quran.surahs[nextNum - 1].name}</span>
              <Arrow dir="forward" size={15} />
            </Link>
          ) : (
            <span />
          )}
        </nav>

        {bookmarks.length > 0 && (
          <div className="reader-bookmarks">
            <div className="reader-bookmarks-head">
              {hereBookmarks.length > 0 && <span>{t('reader.bookmarksHere')}</span>}
              <Link className="btn ghost" to="/bookmarks">
                <Icon name="bookmark" size={15} />
                <span>{t('reader.allBookmarks', { n: ar(bookmarks.length) })}</span>
              </Link>
            </div>
            {hereBookmarks.length > 0 && (
              <div className="reader-bookmark-chips">
                {hereBookmarks.map((b) => (
                  <button
                    key={`${b.surah}:${b.ayah}`}
                    className="btn"
                    onClick={() => {
                      shouldScroll.current = true
                      setSelected(b.ayah)
                    }}
                  >
                    {t('reader.ayahN', { n: ar(b.ayah) })}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <TafsirPanel
        open={tafsirOpen}
        surah={surah}
        ayahN={selected}
        slug={tafsirSlug}
        onSlugChange={changeTafsir}
        onClose={() => setTafsirOpen(false)}
        onNavigate={navigateAyah}
        actions={
          selected != null
            ? {
                onPlay: () => playFrom(selected),
                onCopy: () => copyAyah(surah.number, surah.name, selected, surah.ayahs[selected - 1].text),
                onShare: () => shareAyah(surah.number, surah.name, selected, surah.ayahs[selected - 1].text),
                onImage: async () => {
                  const trText = showTrans && transData ? transData[String(num)]?.[selected - 1] : undefined
                  const res = await shareAyahCard({
                    surahName: surah.name,
                    surahNumber: surah.number,
                    ayahN: selected,
                    text: surah.ayahs[selected - 1].text,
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
                noteHas: noteKeys.has(`${num}:${selected}`),
                isBookmarked,
                onToggleBookmark: toggleBookmarkSelected,
              }
            : undefined
        }
      />

      <NoteDialog
        open={noteOpen}
        surahNumber={surah.number}
        ayahN={selected}
        ayahText={selected ? (surah.ayahs[selected - 1]?.text ?? '') : ''}
        onClose={() => setNoteOpen(false)}
        onChanged={() => setNotes(getNotes())}
      />

      <AudioPlayer
        visible={audioOn}
        reciter={reciter}
        surah={num}
        ayah={currentAyah}
        globalNumber={globalNum}
        label={audioLabel}
        autoPlay={autoPlay}
        onReciterChange={changeReciter}
        onNext={() => stepAudio(1)}
        onPrev={() => stepAudio(-1)}
        onClose={() => setAudioOn(false)}
        onWord={setWordW}
        onJumpTo={(a) => {
          setWordW(null)
          setCurrentAyah(a)
          setAutoPlay(true)
        }}
        hidden={hidden}
        onToggleHidden={toggleHidden}
      />
    </>
  )
}
