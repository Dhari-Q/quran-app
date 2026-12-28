import { CalculationMethod, Coordinates, PrayerTimes, Qibla } from 'adhan'

/** الصلوات الخمس + الشروق */
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'

export const ALL_PRAYERS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']

/** الصلوات ذات الوقت المفروض (الشروق ليس صلاة) */
export const FIVE_PRAYERS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']

export const METHODS = [
  'UmmAlQura',
  'MuslimWorldLeague',
  'Egyptian',
  'Karachi',
  'NorthAmerica',
  'Kuwait',
  'Qatar',
  'Dubai',
  'Singapore',
  'Turkey',
] as const

export type MethodKey = (typeof METHODS)[number]

/** معاملات طريقة الحساب المختارة (adhan) */
export function methodParams(key: string) {
  switch (key) {
    case 'MuslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague()
    case 'Egyptian':
      return CalculationMethod.Egyptian()
    case 'Karachi':
      return CalculationMethod.Karachi()
    case 'NorthAmerica':
      return CalculationMethod.NorthAmerica()
    case 'Kuwait':
      return CalculationMethod.Kuwait()
    case 'Qatar':
      return CalculationMethod.Qatar()
    case 'Dubai':
      return CalculationMethod.Dubai()
    case 'Singapore':
      return CalculationMethod.Singapore()
    case 'Turkey':
      return CalculationMethod.Turkey()
    default:
      return CalculationMethod.UmmAlQura()
  }
}

export function prayerTimesAt(lat: number, lng: number, date: Date, method: string): PrayerTimes {
  return new PrayerTimes(new Coordinates(lat, lng), date, methodParams(method))
}

/** زاوية القبلة من الشمال الحقيقي (درجات) */
export function qiblaAngle(lat: number, lng: number): number {
  return Qibla(new Coordinates(lat, lng))
}

/** الصلاة القادمة (من الخمس) والتاريخ/الوقت — يشمل فجر الغد بعد العشاء */
export function nextPrayer(lat: number, lng: number, now: Date, method: string): { key: PrayerKey; time: Date } {
  const pt = prayerTimesAt(lat, lng, now, method)
  for (const p of FIVE_PRAYERS) {
    if (pt[p].getTime() > now.getTime()) return { key: p, time: pt[p] }
  }
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 12)
  const tt = prayerTimesAt(lat, lng, tomorrow, method)
  return { key: 'fajr', time: tt.fajr }
}

/** فرق الزاوية بين اتجاهين بالدرجات (0..180) */
export function angleDiff(a: number, b: number): number {
  const d = Math.abs(a - b) % 360
  return d > 180 ? 360 - d : d
}

/** إحداثيات مُدخلة يدوياً */
export interface ManualCoords {
  lat: number
  lng: number
}

const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩'

function parseCoordPart(raw: string): number {
  const normalized = raw
    .trim()
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, '.')
  if (!normalized) return Number.NaN
  return Number(normalized)
}

/**
 * تحليل خطي العرض والطول المُدخلين يدوياً (يقبل الأرقام العربية-الهندية والفاصلة العشرية ٫).
 * يعيد null إن كان الإدخال غير رقمي أو خارج النطاق: خط العرض −90..90 وخط الطول −180..180.
 */
export function parseManualCoords(latText: string, lngText: string): ManualCoords | null {
  const lat = parseCoordPart(latText)
  const lng = parseCoordPart(lngText)
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null
  return { lat, lng }
}
