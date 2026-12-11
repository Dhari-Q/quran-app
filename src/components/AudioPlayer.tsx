import { useEffect, useRef, useState } from 'react'
import { loadSegments } from '../lib/data'
import type { AyahTiming, SegmentsData } from '../types'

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
}: Props) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [err, setErr] = useState(false)
  const [segState, setSegState] = useState<SegState | null>(null)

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
  const onWordRef = useRef(onWord)
  onWordRef.current = onWord
  const lastWordRef = useRef<number | null>(null)
  const advancedRef = useRef<number | null>(null)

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
    if (advancedRef.current === ayah) return
    advancedRef.current = ayah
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

  // 3) تغيّر الآية: ضبط الموضع + إعادة ضبط تمييز الكلمات
  useEffect(() => {
    advancedRef.current = null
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

  const toggle = () => {
    const el = audioRef.current
    if (!el || !src) return
    if (playing) el.pause()
    else el.play().catch(() => setErr(true))
  }

  const pct = duration ? (progress / duration) * 100 : 0

  return (
    <div className={`player ${visible ? 'on' : ''}`} role="region" aria-label="مشغل التلاوة">
      <audio
        ref={audioRef}
        src={src || undefined}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => {
          const el = e.currentTarget
          const t = el.currentTime
          if (entry && ayah != null) {
            const from = entry[0] / 1000
            const to = entry[1] / 1000
            setProgress(Math.max(0, Math.min(t - from, to - from)))
            setDuration(Math.max(0, to - from))
            if (!el.paused && t >= to - 0.03) advance()
          } else {
            setProgress(t)
            setDuration(el.duration || 0)
          }
        }}
        onLoadedMetadata={() => {
          // ضمان موضع الآية بعد جهوزية الملف (خاصة مع الملفات الكبيرة)
          seekEntry()
        }}
        onEnded={onNext}
        onError={() => setErr(true)}
      />
      <div className="player-row">
        <button className="icon-btn" onClick={onPrev} aria-label="الآية السابقة" title="السابقة">
          ⏮
        </button>
        <button className="icon-btn main" onClick={toggle} aria-label={playing ? 'إيقاف' : 'تشغيل'}>
          {playing ? '⏸' : '▶'}
        </button>
        <button className="icon-btn" onClick={onNext} aria-label="الآية التالية" title="التالية">
          ⏭
        </button>
        <div className="ayah-label">
          {label}
          <small>{err ? 'تعذّر التحميل — تحقق من الاتصال' : rec.name}</small>
        </div>
        <select
          value={reciter}
          onChange={(e) => onReciterChange(e.target.value)}
          aria-label="اختيار القارئ"
        >
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
        <button className="close" onClick={onClose} aria-label="إغلاق المشغل">
          ✕
        </button>
      </div>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
