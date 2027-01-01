import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ar } from '../lib/format'
import { getLastPage, getWird, setWirdPlan } from '../lib/store'
import { TOTAL_PAGES, last7Days, summarizeWird } from '../lib/wird'
import { useI18n } from '../i18n/core'
import { toast } from '../components/Toast'
import { Arrow } from '../components/Icon'
import type { DictKey } from '../i18n/dict'
import type { WirdData } from '../types'

const PLAN_KEYS: Record<number, DictKey> = {
  0: 'wird.plan0',
  30: 'wird.plan30',
  60: 'wird.plan60',
  90: 'wird.plan90',
}
const PLANS = [0, 30, 60, 90]

export default function Wird() {
  const { t, lang } = useI18n()
  const [wird, setWirdState] = useState<WirdData>(() => getWird())
  const [planChoice, setPlanChoice] = useState<number>(() => {
    const w = getWird()
    return w.plan || 30
  })
  const [now] = useState(() => new Date())

  useEffect(() => {
    document.title = t('wird.docTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  const summary = useMemo(() => summarizeWird(wird, now), [wird, now])
  const days = useMemo(() => last7Days(wird, lang, now), [wird, lang, now])
  const todayPct = Math.min(100, Math.round((summary.todayRead / summary.targetPerDay) * 100))
  const behindBy = summary.behindBy
  const maxDay = Math.max(summary.targetPerDay, ...days.map((d) => d.count), 1)
  const hasHistory = days.some((d) => d.count > 0)

  const startPlan = () => {
    if (summary.active && !window.confirm(t('wird.restartConfirm'))) return
    setWirdState(setWirdPlan(planChoice))
    toast(t('wird.planSet'))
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
        <h2>{t('wird.title')}</h2>
        <p className="sub">{t('wird.sub')}</p>
      </header>

      <div className="wird-top">
        <div className="feature-card today-card">
          <div className="label">{t('wird.today')}</div>
          <div className="big-num">
            {ar(summary.todayRead)} <small>/ {ar(summary.targetPerDay)}</small>
          </div>
          <div className="bar" role="presentation">
            <i style={{ width: `${todayPct}%` }} />
          </div>
          <div className={`next-sub ${summary.doneToday ? 'ok' : ''}`}>
            {summary.doneToday ? t('wird.doneToday') : t('wird.target', { n: ar(summary.targetPerDay) })}
          </div>
        </div>

        {summary.active ? (
          <div className="feature-card plan-card">
            <div className="label">
              {t('wird.dayOf', {
                d: ar(summary.dayNumber),
                m: ar(summary.plan),
              })}
            </div>
            <div className="big-num">
              {ar(summary.percent)}
              <small>%</small>
            </div>
            <div className="bar" role="presentation">
              <i style={{ width: `${summary.percent}%` }} />
            </div>
            <div className="plan-meta">
              <span>
                {t('wird.totalRead', {
                  read: ar(summary.totalRead),
                  total: ar(TOTAL_PAGES),
                })}
              </span>
              {summary.daysLeft > 0 && <span>{t('wird.daysLeft', { n: ar(summary.daysLeft) })}</span>}
            </div>
            {summary.totalRead >= TOTAL_PAGES ? (
              <div className="next-sub ok">{t('wird.completed')}</div>
            ) : summary.behind && behindBy > 0 ? (
              <div className="next-sub warn">{t('wird.behind', { n: ar(behindBy) })}</div>
            ) : (
              <div className="next-sub ok">{t('wird.onTrack')}</div>
            )}
            <div className="cta-row">
              <Link className="btn gold" to={`/page/${summary.nextPage}`}>
                {t('wird.continueAt', { n: ar(summary.nextPage) })}
              </Link>
              <Link className="btn" to={`/page/${getLastPage() || 1}`}>
                {t('wird.openPage')}
              </Link>
            </div>
          </div>
        ) : (
          <div className="feature-card plan-card">
            <div className="label">{t('wird.planLabel')}</div>
            <p className="muted">{t('wird.noPlan')}</p>
          </div>
        )}
      </div>

      <div className="feature-card plan-settings">
        <h3>{t('wird.planLabel')}</h3>
        <div className="chip-row" role="group" aria-label={t('wird.planLabel')}>
          {PLANS.map((n) => (
            <button
              key={n}
              className={`chip ${planChoice === n ? 'on' : ''}`}
              onClick={() => setPlanChoice(n)}
              aria-pressed={planChoice === n}
            >
              {t(PLAN_KEYS[n])}
            </button>
          ))}
        </div>
        {planChoice > 0 && (
          <div className="next-sub">{t('wird.perDay', { n: ar(Math.ceil(TOTAL_PAGES / planChoice)) })}</div>
        )}
        <div className="cta-row">
          <button className="btn gold" onClick={startPlan}>
            {summary.active ? t('wird.restartPlan') : t('wird.startPlan')}
          </button>
        </div>
      </div>

      <div className="feature-card chart-card">
        <h3>{t('wird.last7')}</h3>
        {hasHistory ? (
          <div className="bars" dir="ltr">
            {days.map((d) => (
              <div className="bar-col" key={d.key}>
                <span className="bar-val">{ar(d.count)}</span>
                <div className="bar-track">
                  <i
                    style={{
                      height: `${Math.max(d.count ? 6 : 0, (d.count / maxDay) * 100)}%`,
                    }}
                  />
                </div>
                <span className="bar-label">{d.label}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted">{t('wird.chartEmpty')}</p>
        )}
      </div>
    </div>
  )
}
