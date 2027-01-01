import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ADHKAR, ADHKAR_CATEGORIES, adhkarOf, type AdhkarCategory, type Dhikr } from '../lib/adhkar'
import { getAdhkarProgress, setAdhkarProgress } from '../lib/store'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'
import { toast } from '../components/Toast'
import { Arrow } from '../components/Icon'
import type { DictKey } from '../i18n/dict'

const CAT_KEYS: Record<AdhkarCategory, DictKey> = {
  morning: 'adhkar.morning',
  evening: 'adhkar.evening',
  wake: 'adhkar.wake',
  sleep: 'adhkar.sleep',
  prayer: 'adhkar.prayer',
  other: 'adhkar.other',
}

export default function Adhkar() {
  const { t } = useI18n()
  const [cat, setCat] = useState<AdhkarCategory>(() => {
    const h = new Date().getHours()
    return h >= 4 && h < 15 ? 'morning' : 'evening'
  })
  const [counts, setCounts] = useState<Record<string, number>>(() => getAdhkarProgress())

  useEffect(() => {
    document.title = t('adhkar.docTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  const items = useMemo(() => adhkarOf(cat), [cat])
  const doneItems = items.filter((d) => (counts[d.id] ?? 0) >= d.count).length
  const allDone = doneItems === items.length && items.length > 0

  const tap = (d: Dhikr) => {
    const cur = counts[d.id] ?? 0
    if (cur >= d.count) return
    const next = { ...counts, [d.id]: cur + 1 }
    setCounts(next)
    setAdhkarProgress(next)
    if (cur + 1 >= d.count && items.every((x) => x.id === d.id || (next[x.id] ?? 0) >= x.count)) {
      toast(t('adhkar.catDone', { name: t(CAT_KEYS[cat]) }))
    }
  }

  const resetCat = () => {
    const next = { ...counts }
    for (const d of items) delete next[d.id]
    setCounts(next)
    setAdhkarProgress(next)
    toast(t('adhkar.resetDone'))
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
        <h2>{t('adhkar.title')}</h2>
        <p className="sub">{t('adhkar.sub')}</p>
      </header>

      <div className="chip-row adhkar-tabs" role="tablist" aria-label={t('adhkar.title')}>
        {ADHKAR_CATEGORIES.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={cat === c}
            className={`chip ${cat === c ? 'on' : ''}`}
            onClick={() => setCat(c)}
          >
            {t(CAT_KEYS[c])}
          </button>
        ))}
      </div>

      <div className="adhkar-bar">
        <span className={`adhkar-progress ${allDone ? 'ok' : ''}`}>
          {allDone
            ? t('adhkar.catDone', { name: t(CAT_KEYS[cat]) })
            : t('adhkar.progress', {
                done: ar(doneItems),
                total: ar(items.length),
              })}
        </span>
        <button className="btn ghost" onClick={resetCat}>
          {t('adhkar.reset')}
        </button>
      </div>

      <p className="fineprint">{t('adhkar.tap')}</p>

      <div className="adhkar-list" key={cat}>
        {items.map((d) => {
          const cur = Math.min(d.count, counts[d.id] ?? 0)
          const complete = cur >= d.count
          return (
            <button
              key={d.id}
              type="button"
              className={`dhikr-card ${complete ? 'done' : ''}`}
              onClick={() => tap(d)}
              disabled={complete}
              aria-label={`${d.text.slice(0, 40)} — ${complete ? t('adhkar.done') : `${cur}/${d.count}`}`}
            >
              <span className="dhikr-text" dir="rtl" lang="ar">
                {d.text}
              </span>
              {d.note && (
                <span className="dhikr-note" dir="rtl" lang="ar">
                  {d.note}
                </span>
              )}
              <span className="dhikr-foot">
                <span className="dhikr-source" dir="rtl" lang="ar">
                  {t('adhkar.source', { s: d.source })}
                </span>
                <span className="dhikr-count">
                  {complete ? t('adhkar.done') : t('adhkar.count', { done: ar(cur), total: ar(d.count) })}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <p className="fineprint">
        {t('adhkar.sub')} · {ADHKAR.length}
      </p>
    </div>
  )
}
