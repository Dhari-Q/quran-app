import { Fragment, type ReactNode } from 'react'

const WORD_RE = /\p{L}/u

/**
 * رقم الكلمة في توقيتات التلاوة (1-based) → فهرس الرمز في نص الآية المعروض.
 * علامات الوقف (ۛ ۖ ...) تظهر في النص لكنها لا تُعدّ كلمات في التوقيتات،
 * فتُتخطى عند العدّ حتى تبقى المطابقة صحيحة.
 */
export function wordToToken(text: string, w: number): number | null {
  if (!Number.isFinite(w) || w < 1) return null
  const tokens = text.trim().split(/\s+/)
  let seen = 0
  for (let i = 0; i < tokens.length; i++) {
    if (!WORD_RE.test(tokens[i])) continue
    seen++
    if (seen === w) return i
  }
  return null
}

/** تقسيم نص الآية إلى كلمات، مع تمييز الكلمة الجارية أثناء التلاوة */
export function karaokeText(text: string, active: number | null): ReactNode {
  const tokens = text.trim().split(/\s+/)
  return tokens.map((t, i) => (
    <Fragment key={i}>
      {i > 0 ? ' ' : null}
      <span className={i === active ? 'kw on' : 'kw'}>{t}</span>
    </Fragment>
  ))
}

/* ----------------------- إخفاء كلمات متفرقة (اختبار الحفظ) ----------------------- */

/**
 * 0 = متوقف · 1 = خفيف (كلمة من كل ٤) · 2 = كثيف (كلمة من كل ٢) · 3 = كل الكلمات (اختبار حفظ كامل)
 */
export type HideMode = 0 | 1 | 2 | 3

/** الوضع التالي في الدورة: متوقف → خفيف → كثيف → كل الكلمات → متوقف */
export function nextHideMode(m: HideMode): HideMode {
  return ((m + 1) % 4) as HideMode
}

export interface WordRevealOptions {
  /** بذرة ثابتة للآية (مثل "2:255") — تجعل الإخفاء حتمياً لا يتغير بين الإعادات */
  seed: string
  hideMode: HideMode
  /** هل كُشفت الكلمة يدوياً؟ */
  isRevealed?: (tokenIndex: number) => boolean
  onReveal?: (tokenIndex: number) => void
}

function hashSeed(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

/** هل تُخفى الكلمة عند هذا الفهرس في هذا الوضع؟ */
export function isWordHidden(seed: string, tokenIndex: number, mode: HideMode): boolean {
  if (mode === 0) return false
  if (mode === 3) return true
  const v = hashSeed(`${seed}#${tokenIndex}`) % 100
  return mode === 1 ? v < 25 : v < 50
}

/**
 * عرض كلمات الآية مع تمييز الكلمة الجارية أثناء التلاوة،
 * وإخفاء كلمات متفرقة قابلة للكشف بالنقر عند تفعيل اختبار الحفظ.
 */
export function renderWords(text: string, active: number | null, opts: WordRevealOptions): ReactNode {
  const tokens = text.trim().split(/\s+/)
  return tokens.map((tk, i) => {
    const hasLetters = WORD_RE.test(tk)
    const hidden = hasLetters && isWordHidden(opts.seed, i, opts.hideMode) && !opts.isRevealed?.(i)
    const classes = 'kw' + (i === active ? ' on' : '') + (hidden ? ' wh' : '')
    return (
      <Fragment key={i}>
        {i > 0 ? ' ' : null}
        {hidden ? (
          <span
            className={classes}
            role="button"
            tabIndex={0}
            aria-label={tk}
            onClick={(e) => {
              e.stopPropagation()
              opts.onReveal?.(i)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                e.stopPropagation()
                opts.onReveal?.(i)
              }
            }}
          >
            {tk}
          </span>
        ) : (
          <span className={classes}>{tk}</span>
        )}
      </Fragment>
    )
  })
}
