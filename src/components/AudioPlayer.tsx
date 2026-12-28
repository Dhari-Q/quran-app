import { useEffect, useRef, useState } from 'react'
import { loadSegments } from '../lib/data'
import { getPrefs, setPrefs } from '../lib/store'
import { ar } from '../lib/format'
import { downloadAudio, isAudioCached, removeAudio } from '../lib/audioCache'
import { toast } from './Toast'
import { useI18n } from '../i18n/core'
import type { AyahTiming, SegmentsData } from '../types'

/** ترتيب قيم التكرار: ١ ثم ٣ ثم ٥ ثم ∞ (الصفر = بلا حد) */
const REPEAT_ORDER = [1, 3, 5, 0]
/** فاصل قصير بين دورات تكرار الآية (مللي ثانية) */
const REPEAT_GAP_MS = 1400
/** سرعات التلاوة المتاحة */
const RATES = [0.75, 1, 1.25, 1.5, 2]
/** خيارات مؤقّت النوم بالدقائق (0 = إيقاف) */
const SLEEP_STEPS = [0, 5, 10, 15, 30, 60]

export interface Reciter {
  id: string
  name: string
  /** مجلد ملفات التوقيتات في /data/seg */
  slug: string
  /** مجلد الصوت في خادم quranicaudio */
  folder: string
}

export const RECITERS: Reciter[] = [
  {
    id: 'ar.alafasy',
    name: 'مشاري العفاسي',
    slug: 'alafasy',
    folder: 'mishari_al_afasy',
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'عبد الباسط (مرتل)',
    slug: 'abdulbasit',
    folder: 'abdul_baset',
  },
  {
    id: 'ar.husary',
    name: 'محمود الحصري',
    slug: 'husary',
    folder: 'khalil_al_husary',
  },
  {
    id: 'ar.minshawi',
    name: 'محمد المنشاوي',
    slug: 'minshawi',
    folder: 'siddiq_minshawi',
  },
  {
    id: 'ar.abdurrahmaansudais',
    name: 'عبد الرحمن السديس',
    slug: 'sudais',
    folder: 'abdurrahmaan_as_sudais',
  },
  {
    id: 'ar.shaatree',
    name: 'أبو بكر الشاطري',
    slug: 'shaatree',
    folder: 'abu_bakr_shatri',
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'ماهر المعيقلي',
    slug: 'maher',
    folder: 'maher_almu3aiqly',
  },
  {
    id: 'ar.yasseraldossari',
    name: 'ياسر الدوسري',
    slug: 'yasser',
    folder: 'yasser_ad-dussary',
  },
  {
    id: 'ar.saoodshuraym',
    name: 'سعود الشريم',
    slug: 'shuraim',
    folder: 'saud_ash-shuraym',
  },
  {
    id: 'ar.saadalghamdi',
    name: 'سعد الغامدي',
    slug: 'ghamdi',
    folder: 'sa3d_al-ghaamidi',
  },
]

/** مقطع مُكرَّر (أ–ب) داخل سورة واحدة */
interface ABRange {
  surah: number
  a: number
  /** null = في انتظار تحديد «ب» */
  b: number | null
}

interface Props {
  visible: boolean
  reciter: string
  surah: number | null
  ayah: number | null
  /** الترقيم العالمي — مصدر احتياطي عند غياب ملفات التوقيتات */
  globalNumber: number | null
  label: string
  autoPlay: boolean
  onReciterChange: (id: string) => void
  onNext: () => void
  onPrev: () => void
  onClose: () => void
  onPlayingChange?: (playing: boolean) => void
  /** رقم الكلمة الجارية (1-based) حسب توقيتات التلاوة، أو null */
  onWord?: (w: number | null) => void
  /** القفز إلى آية محددة داخل السورة الحالية (لتكرار مقطع أ–ب) */
  onJumpTo?: (ayah: number) => void
  /** إخفاء نص المصحف لاختبار الحفظ */
  hidden: boolean
  onToggleHidden: () => void
}

interface SegState {
  key: string
  data: SegmentsData | null
  failed: boolean
}

const pad2 = (n: number) => String(n).padStart(2, '0')

export function AudioPlayer({
  visible,
  reciter,
  surah,
  ayah,
  globalNumber,
  label,
  autoPlay,
  onReciterChange,
  onNext,
  onPrev,
  onClose,
  onPlayingChange,
  onWord,
  onJumpTo,
  hidden,
  onToggleHidden,
}: Props) {
  const { t } = useI18n()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [err, setErr] = useState(false)
  const [segState, setSegState] = useState<SegState | null>(null)
  /** عدد تكرارات الآية: ١ | ٣ | ٥ | ٠ = ∞ (محفوظ كتفضيل) */
  const [repeat, setRepeat] = useState(() => getPrefs().repeat)
  /** سرعة التلاوة (محفوظة كتفضيل) */
  const [rate, setRate] = useState(() => {
    const r = getPrefs().rate
    return RATES.includes(r) ? r : 1
  })
  /** مؤقّت النوم: الدقائق المختارة ونهاية العدّ */
  const [sleepMin, setSleepMin] = useState(0)
  const [sleepEnd, setSleepEnd] = useState<number | null>(null)
  const [sleepLeft, setSleepLeft] = useState(0)
  /** تكرار مقطع أ–ب */
  const [ab, setAb] = useState<ABRange | null>(null)
  /** الدورات المكتملة للآية الحالية (للعرض) */
  const [cycle, setCycle] = useState(0)
  /** هل تلاوة السورة الحالية مُنزَّلة للاستماع دون اتصال؟ */
  const [hasAudio, setHasAudio] = useState(false)
  const [dlBusy, setDlBusy] = useState(false)

  const rec = RECITERS.find((r) => r.id === reciter) ?? RECITERS[0]
  const active = surah != null && ayah != null
  const segKey = active ? `${rec.slug}:${surah}` : ''
  const segs = segState && segState.key === segKey ? segState.data : null
  const failed = !!segState && segState.key === segKey && segState.failed
  const entry: AyahTiming | null = segs && ayah != null ? (segs.v[ayah - 1] ?? null) : null

  const src = !active
    ? ''
    : segs
      ? segs.u
      : failed && globalNumber
        ? `https://cdn.islamic.network/quran/audio/128/${reciter}/${globalNumber}.mp3`
        : ''

  const onNextRef = useRef(onNext)
  onNextRef.current = onNext
  const onPrevRef = useRef(onPrev)
  onPrevRef.current = onPrev
  const onWordRef = useRef(onWord)
  onWordRef.current = onWord
  const onJumpToRef = useRef(onJumpTo)
  onJumpToRef.current = onJumpTo
  const lastWordRef = useRef<number | null>(null)
  const advancedRef = useRef<number | null>(null)

  const repeatRef = useRef(repeat)
  repeatRef.current = repeat
  const rateRef = useRef(rate)
  rateRef.current = rate
  const abRef = useRef(ab)
  abRef.current = ab
  const ayahRef = useRef(ayah)
  ayahRef.current = ayah
  const surahRef = useRef(surah)
  surahRef.current = surah
  const cycleRef = useRef(0)
  /** مؤقّت الفاصل بين دورات التكرار */
  const gapTimer = useRef<number | null>(null)

  const clearGap = () => {
    if (gapTimer.current != null) {
      window.clearTimeout(gapTimer.current)
      gapTimer.current = null
    }
  }

  const resetCycle = () => {
    clearGap()
    cycleRef.current = 0
    setCycle(0)
  }

  const changeRepeat = () => {
    setRepeat((prev) => REPEAT_ORDER[(REPEAT_ORDER.indexOf(prev) + 1) % REPEAT_ORDER.length])
  }

  const changeRate = () => {
    setRate((prev) => RATES[(RATES.indexOf(prev) + 1) % RATES.length])
  }

  const cycleSleep = () => {
    const next = SLEEP_STEPS[(SLEEP_STEPS.indexOf(sleepMin) + 1) % SLEEP_STEPS.length]
    setSleepMin(next)
    if (next > 0) {
      setSleepEnd(Date.now() + next * 60_000)
      setSleepLeft(next * 60)
    } else {
      setSleepEnd(null)
      setSleepLeft(0)
    }
  }

  const clickAB = () => {
    if (surah == null || ayah == null) return
    setAb((cur) => {
      if (!cur || cur.surah !== surah) return { surah, a: ayah, b: null }
      if (cur.b == null) {
        if (ayah > cur.a) return { ...cur, b: ayah }
        // اختار آية قبل «أ» → تعتبر «أ» الجديدة
        return { surah, a: ayah, b: null }
      }
      return null
    })
  }

  const toggleDownload = async () => {
    if (!src || dlBusy) return
    setDlBusy(true)
    try {
      if (hasAudio) {
        await removeAudio(src)
        setHasAudio(false)
        toast(t('toast.dlRemoved'))
      } else {
        await downloadAudio(src)
        setHasAudio(true)
        toast(t('toast.dlDone'))
      }
    } catch {
      toast(t('toast.dlFailed'))
    } finally {
      setDlBusy(false)
    }
  }

  // حفظ التكرار والسرعة كتفضيلات + تطبيق السرعة على العنصر الصوتي
  useEffect(() => {
    setPrefs({ repeat })
  }, [repeat])

  useEffect(() => {
    setPrefs({ rate })
    const el = audioRef.current
    if (el) {
      el.defaultPlaybackRate = rate
      el.playbackRate = rate
    }
  }, [rate])

  // مؤقّت النوم: عدّ تنازلي ثم إيقاف التشغيل تلقائياً
  useEffect(() => {
    if (sleepEnd == null) return
    const tick = () => {
      const leftMs = sleepEnd - Date.now()
      if (leftMs <= 0) {
        audioRef.current?.pause()
        setSleepEnd(null)
        setSleepMin(0)
        setSleepLeft(0)
        toast(t('player.sleepDone'))
        return
      }
      setSleepLeft(Math.ceil(leftMs / 1000))
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [sleepEnd, t])

  // تغيير السورة يلغي مقطع أ–ب (المقطع داخل سورة واحدة)
  useEffect(() => {
    setAb(null)
  }, [surah])

  const seekEntry = () => {
    const el = audioRef.current
    if (!el || !entry) return
    const from = entry[0] / 1000
    if (Math.abs(el.currentTime - from) > 0.15) {
      try {
        el.currentTime = from
      } catch {
        /* تجاهل */
      }
    }
  }

  const reportWord = (w: number | null) => {
    if (w === lastWordRef.current) return
    lastWordRef.current = w
    onWordRef.current?.(w)
  }

  const advance = () => {
    if (advancedRef.current === ayah || ayah == null) return
    // في وسط الفاصل بين الدورات: لا تتكرر الدعوة (تُستدعى من حلقة الإطارات)
    if (gapTimer.current != null) return
    const el = audioRef.current
    const target = repeatRef.current
    // تكرار الآية: فاصل قصير ثم العودة إلى بداها
    if (entry && el && (target === 0 || cycleRef.current + 1 < target)) {
      cycleRef.current += 1
      setCycle(cycleRef.current)
      reportWord(null)
      el.pause()
      const myAyah = ayah
      gapTimer.current = window.setTimeout(() => {
        gapTimer.current = null
        // غادرت الآية أثناء الفاصل — لا شيء يُعاد
        if (ayahRef.current !== myAyah) return
        try {
          el.currentTime = entry[0] / 1000
        } catch {
          /* تجاهل */
        }
        el.play()
          .then(() => setPlaying(true))
          .catch(() => setPlaying(false))
      }, REPEAT_GAP_MS)
      return
    }
    // تكرار مقطع أ–ب: عند آخر آية في المقطع نعود إلى «أ»
    const range = abRef.current
    if (range && range.b != null && surahRef.current === range.surah && ayah >= range.a && ayah <= range.b) {
      if (ayah === range.b) {
        if (range.a === ayah) {
          // مقطع من آية واحدة: أعدها من بدايتها (مثل تكرار الآية)
          resetCycle()
          reportWord(null)
          if (entry && el) {
            el.pause()
            const myAyah = ayah
            gapTimer.current = window.setTimeout(() => {
              gapTimer.current = null
              if (ayahRef.current !== myAyah) return
              try {
                el.currentTime = entry[0] / 1000
              } catch {
                /* تجاهل */
              }
              el.play()
                .then(() => setPlaying(true))
                .catch(() => setPlaying(false))
            }, REPEAT_GAP_MS)
            return
          }
        } else if (onJumpToRef.current) {
          advancedRef.current = ayah
          resetCycle()
          onJumpToRef.current(range.a)
          return
        }
      }
    }
    advancedRef.current = ayah
    resetCycle()
    onNextRef.current()
  }

  // 1) تحميل توقيتات السورة للقارئ الحالي (مع إعادة المحاولة عند تغيّر المفتاح)
  useEffect(() => {
    if (!active || surah == null) return
    const k = `${rec.slug}:${surah}`
    let alive = true
    setSegState((s) => (s && s.key === k ? s : null))
    loadSegments(rec.slug, surah).then(
      (d) => {
        if (alive) setSegState({ key: k, data: d, failed: false })
      },
      () => {
        if (alive) setSegState({ key: k, data: null, failed: true })
      },
    )
    return () => {
      alive = false
    }
  }, [active, surah, rec.slug])

  // 2) تغيّر المصدر: تحميل جديد من موضع الآية
  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    if (!src) {
      el.pause()
      return
    }
    setErr(false)
    setProgress(0)
    setDuration(0)
    resetCycle()
    el.defaultPlaybackRate = rateRef.current
    el.playbackRate = rateRef.current
    el.load()
    seekEntry()
    if (autoPlay) {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false))
    } else {
      setPlaying(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  // 2.5) تحديث حالة التنزيل عند تغيّر المصدر (سورة أو قارئ جديدان)
  useEffect(() => {
    let alive = true
    setHasAudio(false)
    if (!src) return
    isAudioCached(src).then((h) => {
      if (alive) setHasAudio(h)
    })
    return () => {
      alive = false
    }
  }, [src])

  // 3) تغيّر الآية: ضبط الموضع + إعادة ضبط تمييز الكلمات ودورات التكرار
  useEffect(() => {
    advancedRef.current = null
    resetCycle()
    reportWord(null)
    const el = audioRef.current
    if (!el || !src) return
    el.defaultPlaybackRate = rateRef.current
    el.playbackRate = rateRef.current
    seekEntry()
    if (autoPlay && visible && el.paused) {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ayah, segs])

  // 4) فتح المشغل: تشغيل من موضع الآية — إغلاقه: إيقاف فوري
  useEffect(() => {
    const el = audioRef.current
    if (!el) return
    if (!visible) {
      el.pause()
      resetCycle()
      reportWord(null)
      return
    }
    if (!autoPlay || !src) return
    seekEntry()
    el.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible])

  // 5) إبلاغ الصفحة بتغيّر حالة التشغيل
  useEffect(() => {
    onPlayingChange?.(playing)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  // 6) حلقة التمييز: متابعة الكلمة الجارية والإنتقال بين الآيات بدقة الإطارات
  useEffect(() => {
    if (!playing || !segs || ayah == null) return
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const el = audioRef.current
      if (!el || el.paused) return
      const e = segs.v[ayah - 1]
      if (!e) return
      const tMs = el.currentTime * 1000
      if (tMs >= e[1] - 30 && advancedRef.current !== ayah) {
        advance()
        return
      }
      let w: number | null = null
      for (const s of e[2]) {
        if (tMs >= s[1]) w = s[0]
        else break
      }
      reportWord(w)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, segs, ayah])

  // 7) لوحة المفاتيح: مسافة = تشغيل/إيقاف (إلا أثناء الكتابة في الحقول)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!visible) return
      const el = audioRef.current
      if (!el) return
      const t = e.target as HTMLElement | null
      if (
        t &&
        (t instanceof HTMLInputElement ||
          t instanceof HTMLTextAreaElement ||
          t instanceof HTMLSelectElement ||
          t.isContentEditable)
      )
        return
      if (e.code === 'Space') {
        e.preventDefault()
        if (playing) el.pause()
        else el.play().catch(() => undefined)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, playing])

  // 7.5) إغلاق المشغّل يلغي مؤقّت النوم
  useEffect(() => {
    if (visible) return
    setSleepEnd(null)
    setSleepMin(0)
    setSleepLeft(0)
  }, [visible])

  // 8) تنظيف مؤقّت الفاصل عند مغادرة الصفحة
  useEffect(() => clearGap, [])

  // 9) أزرار التشغيل على شاشة القفل (Media Session API)
  useEffect(() => {
    if (!('mediaSession' in navigator)) return
    const ms = navigator.mediaSession
    if (!visible || !src) {
      try {
        ms.metadata = null
        ms.playbackState = 'paused'
      } catch {
        /* تجاهل */
      }
      // إلغاء تسجيل الأزرار كي لا تتحكم شاشة القفل بمشغل مُغلق
      const clear = (a: MediaSessionAction) => {
        try {
          ms.setActionHandler(a, null)
        } catch {
          /* تجاهل */
        }
      }
      clear('play')
      clear('pause')
      clear('previoustrack')
      clear('nexttrack')
      return
    }
    try {
      ms.metadata = new MediaMetadata({
        title: label || t('app.brand'),
        artist: rec.name,
        album: t('app.brand'),
      })
    } catch {
      /* تجاهل */
    }
    ms.playbackState = playing ? 'playing' : 'paused'
    const set = (a: MediaSessionAction, h: MediaSessionActionHandler | null) => {
      try {
        ms.setActionHandler(a, h)
      } catch {
        /* تجاهل */
      }
    }
    set('play', () => {
      audioRef.current?.play().catch(() => undefined)
    })
    set('pause', () => {
      audioRef.current?.pause()
    })
    set('previoustrack', () => {
      clearGap()
      onPrevRef.current()
    })
    set('nexttrack', () => {
      advance()
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, src, label, rec.name, playing, t])

  const toggle = () => {
    const el = audioRef.current
    if (!el || !src) return
    // أثناء الفاصل بين دورات التكرار: إلغاء المؤقّت وبدء الدورة التالية فوراً
    if (gapTimer.current != null) {
      clearGap()
      seekEntry()
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setErr(true))
      return
    }
    if (playing) el.pause()
    else el.play().catch(() => setErr(true))
  }

  const pct = duration ? (progress / duration) * 100 : 0
  const sleepActive = sleepEnd != null
  const sleepText = `${pad2(Math.floor(sleepLeft / 60))}:${pad2(sleepLeft % 60)}`
  const abForThisSurah = ab && ab.surah === surah ? ab : null
  const abPicking = !!abForThisSurah && abForThisSurah.b == null
  const abActive = !!abForThisSurah && abForThisSurah.b != null

  const abTitle = abActive
    ? t('player.abClear')
    : abPicking
      ? t('player.abPickB', { n: ar(ayah ?? 1) })
      : t('player.abPickA', { n: ar(ayah ?? 1) })

  return (
    <div className={`player ${visible ? 'on' : ''}`} role="region" aria-label={t('player.regionLabel')}>
      <audio
        ref={audioRef}
        src={src || undefined}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget
          const now = el.currentTime
          if (entry && ayah != null) {
            const from = entry[0] / 1000
            const to = entry[1] / 1000
            setProgress(Math.max(0, Math.min(now - from, to - from)))
            setDuration(Math.max(0, to - from))
            if (!el.paused && now >= to - 0.03) advance()
          } else {
            setProgress(now)
            setDuration(el.duration || 0)
          }
        }}
        onLoadedMetadata={() => {
          // ضمان موضع الآية بعد جهوزية الملف (خاصة مع الملفات الكبيرة)
          seekEntry()
        }}
        onEnded={advance}
        onError={() => setErr(true)}
      />
      <div className="player-row">
        <button className="icon-btn" onClick={onPrev} aria-label={t('player.prevAyah')} title={t('player.prev')}>
          ⏮
        </button>
        <button className="icon-btn main" onClick={toggle} aria-label={playing ? t('player.pause') : t('player.play')}>
          {playing ? '⏸' : '▶'}
        </button>
        <button className="icon-btn" onClick={onNext} aria-label={t('player.nextAyah')} title={t('player.next')}>
          ⏭
        </button>
        <div className="ayah-label">
          {label}
          <small>
            {err
              ? t('player.errLoad')
              : cycle > 0
                ? repeat === 0
                  ? t('player.cycle', { n: ar(cycle + 1) })
                  : t('player.cycleOf', { n: ar(cycle + 1), m: ar(repeat) })
                : rec.name}
          </small>
        </div>
        <select
          value={reciter}
          onChange={(e) => onReciterChange(e.target.value)}
          aria-label={t('player.reciterSelect')}
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <button className="close" onClick={onClose} aria-label={t('player.close')}>
          ✕
        </button>
      </div>
      <div className="player-tools">
        <button
          className={`icon-btn ${repeat !== 1 ? 'on' : ''}`}
          onClick={changeRepeat}
          aria-label={repeat === 0 ? t('player.repeatAriaUnlimited') : t('player.repeatAriaN', { n: ar(repeat) })}
          title={t('player.repeatTitle')}
        >
          {repeat === 0 ? '∞' : `×${ar(repeat)}`}
        </button>
        <button
          className={`icon-btn text ${rate !== 1 ? 'on' : ''}`}
          onClick={changeRate}
          aria-label={`${t('player.speed')}: ${rate}×`}
          title={t('player.speed')}
          dir="ltr"
        >
          {rate}×
        </button>
        <button
          className={`icon-btn ${sleepActive ? 'on' : ''}`}
          onClick={cycleSleep}
          aria-label={t('player.sleep')}
          title={t('player.sleepTitle')}
        >
          ⏱
        </button>
        <button
          className={`icon-btn text ${abActive || abPicking ? 'on' : ''}`}
          onClick={clickAB}
          aria-label={t('player.ab')}
          title={abTitle}
          dir="ltr"
        >
          A–B
        </button>
        <button
          className={`icon-btn ${hidden ? 'on' : ''}`}
          onClick={onToggleHidden}
          aria-pressed={hidden}
          aria-label={hidden ? t('player.showText') : t('player.hideText')}
          title={hidden ? t('player.showText') : t('player.hideTextTitle')}
        >
          {hidden ? '🙈' : '👁'}
        </button>
        <button
          className={`icon-btn ${hasAudio ? 'on' : ''}`}
          onClick={toggleDownload}
          disabled={dlBusy}
          aria-label={hasAudio ? t('player.dlDelete') : t('player.dlDownload')}
          title={hasAudio ? t('player.dlDeleteTitle') : t('player.dlDownloadTitle')}
        >
          {dlBusy ? '⏳' : hasAudio ? '✓' : '⬇'}
        </button>
        {(sleepActive || abForThisSurah) && (
          <div className="player-status" aria-live="off">
            {sleepActive && (
              <span className="status-chip" title={t('player.sleepTitle')}>
                ⏱ {t('player.sleepLeft', { t: ar(sleepText) })}
              </span>
            )}
            {abForThisSurah && (
              <span className="status-chip gold">
                {abActive
                  ? t('player.abActive', {
                      a: ar(abForThisSurah.a),
                      b: ar(abForThisSurah.b!),
                    })
                  : t('player.abStepB')}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
