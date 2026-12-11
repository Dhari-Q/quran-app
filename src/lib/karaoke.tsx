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
