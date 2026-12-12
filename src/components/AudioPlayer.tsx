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

export interface Reciter {
  id: string
  name: string
  /** مجلد ملفات التوقيتات في /data/seg */
  slug: string
  /** مجلد الصوت في خادم quranicaudio */
  folder: string
}

export const RECITERS: Reciter[] = [
  { id: 'ar.alafasy', name: 'مشاري العفاسي', slug: 'alafasy', folder: 'mishari_al_afasy' },
  { id: 'ar.abdulbasitmurattal', name: 'عبد الباسط (مرتل)', slug: 'abdulbasit', folder: 'abdul_baset' },
  { id: 'ar.husary', name: 'محمود الحصري', slug: 'husary', folder: 'khalil_al_husary' },
  { id: 'ar.minshawi', name: 'محمد المنشاوي', slug: 'minshawi', folder: 'siddiq_minshawi' },
  { id: 'ar.abdurrahmaansudais', name: 'عبد الرحمن السديس', slug: 'sudais', folder: 'abdurrahmaan_as_sudais' },
  { id: 'ar.shaatree', name: 'أبو بكر الشاطري', slug: 'shaatree', folder: 'abu_bakr_shatri' },
]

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
  /** إخفاء نص المصحف لاختبار الحفظ */
  hidden: boolean
  onToggleHidden: () => void
}

interface SegState {
  key: string
  data: SegmentsData | null
  failed: boolean
}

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
  const entry: AyahTiming | null =
    segs && ayah != null ? segs.v[ayah - 1] ?? null : null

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
  const lastWordRef = useRef<number | null>(null)
  const advancedRef = useRef<number | null>(null)

  const repeatRef = useRef(repeat)
  repeatRef.current = repeat
  const cycleRef = useRef(0)
  const ayahRef = useRef(ayah)
  ayahRef.current = ayah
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

  // حفظ التكرار كتفضيل
  useEffect(() => {
    setPrefs({ repeat })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repeat])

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src])

  // 3) تغيّر الآية: ضبط الموضع + إعادة ضبط تمييز الكلمات ودورات التكرار
  useEffect(() => {
    advancedRef.current = null
    resetCycle()
    reportWord(null)
    const el = audioRef.current
    if (!el || !src) return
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

  // 7) لوحة المفاتيح: مسافة = تشغيل/إيقاف
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!visible) return
      const el = audioRef.current
      if (!el) return
      if (e.code === 'Space' && !(e.target instanceof HTMLInputElement)) {
        e.preventDefault()
        if (playing) el.pause()
        else el.play().catch(() => undefined)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, playing])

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
      // إلغاء تسجيل الأزرار كي لا يتحكم شاشة القفل بمشغل مُغلق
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
        <button
          className={`icon-btn ${repeat !== 1 ? 'on' : ''}`}
          onClick={changeRepeat}
          aria-label={
            repeat === 0
              ? t('player.repeatAriaUnlimited')
              : t('player.repeatAriaN', { n: ar(repeat) })
          }
          title={t('player.repeatTitle')}
        >
          {repeat === 0 ? '∞' : `×${ar(repeat)}`}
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
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
