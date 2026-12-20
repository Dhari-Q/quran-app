import type { WirdData } from '../types'
import { todayKey } from './store'

export const TOTAL_PAGES = 604

export interface WirdSummary {
  /** خطة الختمة (0 = بلا خطة) */
  plan: number
  /** صفحات اليوم */
  todayRead: number
  /** الهدف اليومي (بلا خطة: ٤ صفحات) */
  targetPerDay: number
  /** هل أُنجز ورد اليوم؟ */
  doneToday: boolean
  /** الصفحات الفريدة المقروءة منذ بداية الخطة */
  totalRead: number
  /** نسبة الختمة 0..100 */
  percent: number
  /** الصفحات المتبقية للختمة */
  pagesRemaining: number
  /** اليوم من الخطة (1-based) */
  dayNumber: number
  /** الأيام المتبقية (تقديري) */
  daysLeft: number
  /** هل الخطة نشطة؟ */
  active: boolean
  /** أول صفحة لم تُقرأ بعد (للمتابعة) */
  nextPage: number
  /** متأخر عن الجدول؟ */
  behind: boolean
  /** عدد الصفحات المتأخرة عن الجدول */
  behindBy: number
}

const DEFAULT_DAILY = 4

export function summarizeWird(w: WirdData, now = new Date()): WirdSummary {
  const today = todayKey(now)
  const todayPages = w.pages[today] ?? []
  const plan = w.plan
  const active = plan > 0
  const targetPerDay = active ? Math.ceil(TOTAL_PAGES / plan) : DEFAULT_DAILY

  const readSet = new Set<number>()
  for (const [k, arr] of Object.entries(w.pages)) {
    if (k >= w.start) for (const n of arr) readSet.add(n)
  }
  const totalRead = readSet.size
  const pagesRemaining = Math.max(0, TOTAL_PAGES - totalRead)
  const percent = Math.round((totalRead / TOTAL_PAGES) * 100)

  let nextPage = 1
  while (nextPage <= TOTAL_PAGES && readSet.has(nextPage)) nextPage++
  if (nextPage > TOTAL_PAGES) nextPage = TOTAL_PAGES

  const start = new Date(`${w.start}T00:00:00`)
  const dayMs = 24 * 60 * 60 * 1000
  const dayNumber = Math.max(1, Math.floor((now.getTime() - start.getTime()) / dayMs) + 1)
  const daysLeft = active ? Math.max(0, plan - dayNumber) : 0
  // المتأخر = ما كان يجب إنجازه في الأيام المكتملة قبل اليوم الحالي
  const expected = active ? Math.min(TOTAL_PAGES, targetPerDay * Math.min(plan, dayNumber - 1)) : totalRead
  const behindBy = active ? Math.max(0, expected - totalRead) : 0
  const behind = active && behindBy > 0

  return {
    plan,
    todayRead: todayPages.length,
    targetPerDay,
    doneToday: todayPages.length >= targetPerDay,
    totalRead,
    percent,
    pagesRemaining,
    dayNumber,
    daysLeft,
    active,
    nextPage,
    behind,
    behindBy,
  }
}

export interface DayStat {
  key: string
  /** اسم اليوم المختصر حسب اللغة */
  label: string
  count: number
}

/** إحصاء آخر ٧ أيام (الأقدم أولاً) */
export function last7Days(w: WirdData, locale: string, now = new Date()): DayStat[] {
  const out: DayStat[] = []
  const fmt = new Intl.DateTimeFormat(locale, { weekday: 'short' })
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const key = todayKey(d)
    out.push({ key, label: fmt.format(d), count: w.pages[key]?.length ?? 0 })
  }
  return out
}
