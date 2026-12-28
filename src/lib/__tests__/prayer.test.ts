import { describe, expect, it } from 'vitest'
import {
  ALL_PRAYERS,
  FIVE_PRAYERS,
  METHODS,
  angleDiff,
  nextPrayer,
  parseManualCoords,
  prayerTimesAt,
  qiblaAngle,
} from '../prayer'

const DATE = new Date(2026, 5, 21, 12)

describe('prayer times', () => {
  it('computes ordered times for Makkah with Umm al-Qura', () => {
    const pt = prayerTimesAt(21.4225, 39.8262, DATE, 'UmmAlQura')
    const times = ALL_PRAYERS.map((k) => pt[k].getTime())
    for (const t of times) expect(Number.isFinite(t)).toBe(true)
    for (let i = 1; i < times.length; i++) expect(times[i]).toBeGreaterThan(times[i - 1])
  })

  it('returns valid times for every supported calculation method', () => {
    for (const method of METHODS) {
      const pt = prayerTimesAt(30.0444, 31.2357, DATE, method)
      expect(pt.fajr.getTime()).toBeLessThan(pt.dhuhr.getTime())
      expect(pt.maghrib.getTime()).toBeLessThan(pt.isha.getTime())
    }
  })

  it('falls back to Umm al-Qura for unknown method keys', () => {
    const a = prayerTimesAt(21.4225, 39.8262, DATE, 'not-a-method')
    const b = prayerTimesAt(21.4225, 39.8262, DATE, 'UmmAlQura')
    expect(a.fajr.getTime()).toBe(b.fajr.getTime())
  })

  it('finds the next prayer after now', () => {
    const now = new Date(2026, 5, 21, 12)
    const next = nextPrayer(21.4225, 39.8262, now, 'UmmAlQura')
    expect(FIVE_PRAYERS).toContain(next.key)
    expect(next.time.getTime()).toBeGreaterThan(now.getTime())
  })

  it('rolls over to tomorrow’s fajr after isha', () => {
    const pt = prayerTimesAt(21.4225, 39.8262, new Date(2026, 5, 21, 12), 'UmmAlQura')
    const afterIsha = new Date(pt.isha.getTime() + 60_000)
    expect(nextPrayer(21.4225, 39.8262, afterIsha, 'UmmAlQura').key).toBe('fajr')
  })
})

describe('qibla', () => {
  it('points roughly southeast from London and east-southeast from Cairo', () => {
    const london = qiblaAngle(51.5074, -0.1278)
    expect(london).toBeGreaterThan(115)
    expect(london).toBeLessThan(123)
    const cairo = qiblaAngle(30.0444, 31.2357)
    expect(cairo).toBeGreaterThan(130)
    expect(cairo).toBeLessThan(140)
  })
})

describe('angleDiff', () => {
  it('returns the smallest angle between two bearings', () => {
    expect(angleDiff(350, 10)).toBeCloseTo(20)
    expect(angleDiff(10, 350)).toBeCloseTo(20)
    expect(angleDiff(0, 180)).toBeCloseTo(180)
    expect(angleDiff(90, 270)).toBeCloseTo(180)
    expect(angleDiff(45, 45)).toBeCloseTo(0)
  })
})

describe('parseManualCoords', () => {
  it('parses valid decimal coordinates including negative values', () => {
    expect(parseManualCoords('21.4225', '39.8262')).toEqual({ lat: 21.4225, lng: 39.8262 })
    expect(parseManualCoords(' -33.8688 ', '151.2093')).toEqual({ lat: -33.8688, lng: 151.2093 })
    expect(parseManualCoords('0', '0')).toEqual({ lat: 0, lng: 0 })
    expect(parseManualCoords('-90', '180')).toEqual({ lat: -90, lng: 180 })
    expect(parseManualCoords('90', '-180')).toEqual({ lat: 90, lng: -180 })
  })

  it('accepts Arabic-Indic digits and decimal separator', () => {
    expect(parseManualCoords('٢١٫٤٢٢٥', '٣٩٫٨٢٦٢')).toEqual({ lat: 21.4225, lng: 39.8262 })
    expect(parseManualCoords('٣٠', '٣١')).toEqual({ lat: 30, lng: 31 })
  })

  it('rejects empty, non-numeric and out-of-range input', () => {
    expect(parseManualCoords('', '39.8')).toBeNull()
    expect(parseManualCoords('abc', '39.8')).toBeNull()
    expect(parseManualCoords('21.4', '')).toBeNull()
    expect(parseManualCoords('Infinity', '0')).toBeNull()
    expect(parseManualCoords('90.01', '0')).toBeNull()
    expect(parseManualCoords('-90.01', '0')).toBeNull()
    expect(parseManualCoords('0', '180.01')).toBeNull()
    expect(parseManualCoords('0', '-180.01')).toBeNull()
  })
})
