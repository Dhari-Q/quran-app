import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ar } from '../lib/format'
import { getPrayerPrefs, setPrayerPrefs, todayKey } from '../lib/store'
import { claimPrayerNotice, isPrayerNoticeClaimed, prayerNoticeKey, showPrayerNotification } from '../lib/prayerNotice'
import {
  ALL_PRAYERS,
  METHODS,
  angleDiff,
  nextPrayer,
  parseManualCoords,
  prayerTimesAt,
  qiblaAngle,
  type MethodKey,
  type PrayerKey,
} from '../lib/prayer'
import { useI18n } from '../i18n/core'
import { toast } from '../components/Toast'
import { Arrow, Icon } from '../components/Icon'
import type { DictKey } from '../i18n/dict'
import type { PrayerPrefs } from '../types'

const PRAYER_KEYS: Record<PrayerKey, DictKey> = {
  fajr: 'prayer.fajr',
  sunrise: 'prayer.sunrise',
  dhuhr: 'prayer.dhuhr',
  asr: 'prayer.asr',
  maghrib: 'prayer.maghrib',
  isha: 'prayer.isha',
}

const METHOD_KEYS: Record<MethodKey, DictKey> = {
  UmmAlQura: 'prayer.m.UmmAlQura',
  MuslimWorldLeague: 'prayer.m.MuslimWorldLeague',
  Egyptian: 'prayer.m.Egyptian',
  Karachi: 'prayer.m.Karachi',
  NorthAmerica: 'prayer.m.NorthAmerica',
  Kuwait: 'prayer.m.Kuwait',
  Qatar: 'prayer.m.Qatar',
  Dubai: 'prayer.m.Dubai',
  Singapore: 'prayer.m.Singapore',
  Turkey: 'prayer.m.Turkey',
}

const pad2 = (n: number) => String(n).padStart(2, '0')

interface OrientationWithPermission {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

export default function Prayer() {
  const { t, lang } = useI18n()
  const [prefs, setPrefs] = useState<PrayerPrefs>(() => getPrayerPrefs())
  const [now, setNow] = useState(() => new Date())
  const [locating, setLocating] = useState(false)
  const [locErr, setLocErr] = useState('')
  const [latInput, setLatInput] = useState('')
  const [lngInput, setLngInput] = useState('')
  const [manualErr, setManualErr] = useState('')
  const [notifyOn, setNotifyOn] = useState(prefs.notify)
  const [compassAsked, setCompassAsked] = useState(false)
  const [heading, setHeading] = useState<number | null>(null)

  useEffect(() => {
    document.title = t('prayer.docTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  // تحديث الساعة كل ثانية (العد التنازلي)
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const lat = prefs.lat
  const lng = prefs.lng
  const coords = lat != null && lng != null ? { lat, lng } : null
  const dateKey = todayKey(now)

  const locate = () => {
    if (!('geolocation' in navigator)) {
      setLocErr(t('prayer.locError'))
      return
    }
    setLocating(true)
    setLocErr('')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        const next = setPrayerPrefs({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        })
        setPrefs(next)
      },
      () => {
        setLocating(false)
        setLocErr(t('prayer.locError'))
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
    )
  }

  const saveManualLocation = () => {
    const parsed = parseManualCoords(latInput, lngInput)
    if (!parsed) {
      setManualErr(t('prayer.manualError'))
      return
    }
    setManualErr('')
    setLocErr('')
    setPrefs(setPrayerPrefs({ lat: parsed.lat, lng: parsed.lng }))
  }

  const changeLocation = () => {
    const next = setPrayerPrefs({ lat: null, lng: null })
    setPrefs(next)
    setLocErr('')
    setManualErr('')
    setLatInput('')
    setLngInput('')
  }

  const setMethod = (method: string) => {
    setPrefs(setPrayerPrefs({ method }))
  }

  // أوقات اليوم — تُحسب محلياً على الجهاز (تتغير مع اليوم أو الموقع أو الطريقة فقط)
  const todayTimes = useMemo(() => {
    if (lat == null || lng == null) return null
    return prayerTimesAt(lat, lng, new Date(`${dateKey}T12:00:00`), prefs.method)
  }, [lat, lng, prefs.method, dateKey])

  // الصلاة القادمة (تتحدث كل ثانية)
  const nowSec = Math.floor(now.getTime() / 1000)
  const next = useMemo(() => {
    if (lat == null || lng == null) return null
    return nextPrayer(lat, lng, new Date(nowSec * 1000), prefs.method)
  }, [lat, lng, prefs.method, nowSec])

  // جدولة تنبيه دخول الوقت (يعمل والتطبيق مفتوح — لا يوجد خادم إشعارات)
  const nextKey: PrayerKey | undefined = next?.key
  const notifyAt = next ? next.time.getTime() : 0
  useEffect(() => {
    if (!notifyOn || !nextKey || !notifyAt) return
    const key = prayerNoticeKey(dateKey, nextKey)
    if (isPrayerNoticeClaimed(key)) return
    const delay = notifyAt - Date.now()
    if (delay > 2_147_000_000) return
    const timer = window.setTimeout(
      () => {
        // قد يكون المراقب العام أرسل التنبيه قبل حلول المؤقت
        if (!claimPrayerNotice(key)) return
        const title = t('app.brand')
        const body = t('prayer.notifyBody', { name: t(PRAYER_KEYS[nextKey]) })
        void showPrayerNotification(title, body, key).then((shown) => {
          if (!shown) toast(`${title} — ${body}`)
        })
      },
      Math.max(0, delay) + 500,
    )
    return () => window.clearTimeout(timer)
  }, [notifyOn, dateKey, nextKey, notifyAt, t])

  const fmtTime = useMemo(
    () =>
      new Intl.DateTimeFormat(lang === 'ar' ? 'ar-SA' : lang === 'en' ? 'en-US' : lang, {
        hour: 'numeric',
        minute: '2-digit',
      }),
    [lang],
  )

  const hijri = useMemo(() => {
    try {
      return new Intl.DateTimeFormat(`${lang}-u-ca-islamic-umalqura`, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(`${dateKey}T12:00:00`))
    } catch {
      return ''
    }
  }, [lang, dateKey])

  const remainingMs = next ? Math.max(0, next.time.getTime() - now.getTime()) : 0
  const totalSec = Math.floor(remainingMs / 1000)
  const hh = Math.floor(totalSec / 3600)
  const mm = Math.floor((totalSec % 3600) / 60)
  const ss = totalSec % 60
  const countdown = ar(`${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`)

  const qibla = useMemo(() => (lat != null && lng != null ? qiblaAngle(lat, lng) : 0), [lat, lng])
  const aligned = heading != null && angleDiff(heading, qibla) < 7
  const arrowRotation = qibla - (heading ?? 0)

  // بوصلة الجهاز
  useEffect(() => {
    if (!compassAsked) return
    const onOrient = (e: DeviceOrientationEvent) => {
      const wk = (e as DeviceOrientationEvent & { webkitCompassHeading?: number }).webkitCompassHeading
      if (typeof wk === 'number' && !Number.isNaN(wk)) {
        setHeading(wk)
        return
      }
      if (e.absolute && typeof e.alpha === 'number') {
        setHeading((360 - e.alpha) % 360)
      }
    }
    window.addEventListener('deviceorientationabsolute', onOrient as EventListener, true)
    window.addEventListener('deviceorientation', onOrient, true)
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrient as EventListener, true)
      window.removeEventListener('deviceorientation', onOrient, true)
    }
  }, [compassAsked])

  const enableCompass = async () => {
    const D = window.DeviceOrientationEvent as unknown as
      (typeof DeviceOrientationEvent & OrientationWithPermission) | undefined
    if (!D) {
      setCompassAsked(true)
      return
    }
    try {
      if (typeof D.requestPermission === 'function') {
        const res = await D.requestPermission()
        if (res !== 'granted') return
      }
    } catch {
      return
    }
    setCompassAsked(true)
  }

  const toggleNotify = async () => {
    if (notifyOn) {
      setNotifyOn(false)
      setPrefs(setPrayerPrefs({ notify: false }))
      return
    }
    if (!('Notification' in window)) {
      toast(t('prayer.notifyUnsupported'))
      return
    }
    let perm = Notification.permission
    if (perm === 'default') {
      try {
        perm = await Notification.requestPermission()
      } catch {
        perm = 'denied'
      }
    }
    if (perm !== 'granted') {
      toast(t('prayer.notifyDenied'))
      return
    }
    setNotifyOn(true)
    setPrefs(setPrayerPrefs({ notify: true }))
    try {
      new Notification(t('app.brand'), {
        body: t('prayer.notifyTestBody'),
        icon: `${import.meta.env.BASE_URL}icon-192.png`,
      })
    } catch {
      /* تجاهل */
    }
  }

  return (
    <div className="container feature-page">
      <div className="feature-nav">
        <Link className="btn ghost" to="/">
          <Arrow dir="back" size={15} />
          <span>{t('app.index')}</span>
        </Link>
      </div>

      <header className="feature-head">
        <h2>{t('prayer.title')}</h2>
        <p className="sub">{t('prayer.sub')}</p>
        {hijri && <div className="hijri">{hijri}</div>}
      </header>

      {!coords && (
        <div className="feature-card locate-card">
          <p>{t('prayer.sub')}</p>
          <button className="btn gold" onClick={locate} disabled={locating}>
            <Icon name="locate" size={16} />
            <span>{locating ? t('prayer.locating') : t('prayer.locate')}</span>
          </button>
          {locErr && <p className="form-err">{locErr}</p>}

          <div className="manual-loc">
            <h3>{t('prayer.manualTitle')}</h3>
            <div className="manual-grid">
              <label className="field">
                <span>{t('prayer.latLabel')}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={latInput}
                  onChange={(e) => setLatInput(e.target.value)}
                  placeholder="21.4225"
                />
              </label>
              <label className="field">
                <span>{t('prayer.lngLabel')}</span>
                <input
                  type="text"
                  inputMode="decimal"
                  dir="ltr"
                  value={lngInput}
                  onChange={(e) => setLngInput(e.target.value)}
                  placeholder="39.8262"
                />
              </label>
            </div>
            <button className="btn" onClick={saveManualLocation}>
              {t('prayer.manualSave')}
            </button>
            {manualErr && <p className="form-err">{manualErr}</p>}
          </div>
        </div>
      )}

      {coords && todayTimes && next && (
        <>
          <div className="feature-card next-card">
            <div className="label">{t('prayer.next')}</div>
            <div className="next-row">
              <div>
                <div className="next-name">{t(PRAYER_KEYS[next.key])}</div>
                <div className="next-time">{fmtTime.format(next.time)}</div>
              </div>
              <div className="countdown" dir="ltr" aria-live="off">
                {countdown}
              </div>
            </div>
            <div className="next-sub">{t('prayer.after', { t: countdown })}</div>
          </div>

          <div className="prayer-grid">
            {ALL_PRAYERS.map((p) => {
              const isNext = next.key === p
              return (
                <div key={p} className={`prayer-cell ${isNext ? 'on' : ''} ${p === 'sunrise' ? 'soft' : ''}`}>
                  <span className="p-name">{t(PRAYER_KEYS[p])}</span>
                  <span className="p-time">{fmtTime.format(todayTimes[p])}</span>
                </div>
              )
            })}
          </div>

          <div className="feature-card qibla-card">
            <h3>{t('prayer.qibla')}</h3>
            <div className="qibla-wrap">
              <div className={`qibla-compass ${aligned ? 'aligned' : ''}`} aria-hidden="true">
                <div
                  className="qibla-dial"
                  style={{
                    transform: `rotate(${heading != null ? -heading : 0}deg)`,
                  }}
                >
                  <span className="qibla-n">{t('prayer.qiblaNorth')}</span>
                </div>
                <div className="qibla-arrow" style={{ transform: `rotate(${arrowRotation}deg)` }}>
                  <svg viewBox="0 0 40 86" width="34" height="74">
                    <path d="M20 2 L36 44 L20 36 L4 44 Z" fill="currentColor" />
                    <circle cx="20" cy="56" r="4" fill="currentColor" opacity="0.55" />
                    <path d="M20 66 L28 82 L20 76 L12 82 Z" fill="currentColor" opacity="0.35" />
                  </svg>
                </div>
              </div>
              <div className="qibla-info">
                <div className="qibla-deg">{t('prayer.qiblaDeg', { deg: ar(Math.round(qibla)) })}</div>
                {heading != null ? (
                  <>
                    <div className={`qibla-state ${aligned ? 'ok' : ''}`}>
                      {aligned
                        ? t('prayer.qiblaAligned')
                        : t('prayer.qiblaHeading', {
                            deg: ar(Math.round(heading)),
                          })}
                    </div>
                    <div className="qibla-hint">{t('prayer.qiblaCompassHint')}</div>
                  </>
                ) : !compassAsked ? (
                  <>
                    <button className="btn" onClick={enableCompass}>
                      <Icon name="compass" size={16} />
                      <span>{t('prayer.qiblaEnableCompass')}</span>
                    </button>
                    <div className="qibla-hint">
                      {t('prayer.qiblaNoCompass', {
                        deg: ar(Math.round(qibla)),
                      })}
                    </div>
                  </>
                ) : (
                  <div className="qibla-hint">{t('prayer.qiblaNoCompass', { deg: ar(Math.round(qibla)) })}</div>
                )}
              </div>
            </div>
          </div>

          <div className="feature-card settings-card">
            <label className="field">
              <span>{t('prayer.method')}</span>
              <select value={prefs.method} onChange={(e) => setMethod(e.target.value)}>
                {METHODS.map((m) => (
                  <option key={m} value={m}>
                    {t(METHOD_KEYS[m])}
                  </option>
                ))}
              </select>
            </label>

            <div className="field-row">
              <span className="loc-text">
                {t('prayer.savedLoc', {
                  lat: ar(Math.round((coords.lat + Number.EPSILON) * 100) / 100),
                  lng: ar(Math.round((coords.lng + Number.EPSILON) * 100) / 100),
                })}
              </span>
              <button className="btn" onClick={changeLocation}>
                {t('prayer.changeLoc')}
              </button>
            </div>

            <div className="field-row">
              <span className="loc-text">{notifyOn ? t('prayer.notifyOn') : t('prayer.notifyOff')}</span>
              <button className={`btn ${notifyOn ? 'gold' : ''}`} onClick={toggleNotify} aria-pressed={notifyOn}>
                <Icon name="bell" size={15} />
                <span>{t('prayer.notify')}</span>
              </button>
            </div>
            <p className="fineprint">{t('prayer.notifyNote')}</p>
          </div>

          <p className="fineprint">{t('prayer.note')}</p>
        </>
      )}

      {!coords && <p className="fineprint">{t('prayer.note')}</p>}
    </div>
  )
}
