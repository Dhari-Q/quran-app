import { useEffect, useState } from 'react'

let notify: ((msg: string) => void) | null = null

/** يعرض إشعاراً قصيراً في أسفل الشاشة */
export function toast(msg: string) {
  notify?.(msg)
}

export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    notify = (m: string) => setMsg(m)
    return () => {
      notify = null
    }
  }, [])

  useEffect(() => {
    if (!msg) return
    const t = window.setTimeout(() => setMsg(null), 2200)
    return () => window.clearTimeout(t)
  }, [msg])

  return (
    <div className={`toast ${msg ? 'on' : ''}`} role="status" aria-live="polite">
      {msg}
    </div>
  )
}

/** نسخ نص الآية مع مرجعها — مع بديل قديم إن رُفضت الحافظة الآمنة */
export async function copyAyah(surahName: string, ayahN: number, text: string) {
  const payload = `﴿${text}﴾\n[${surahName}: ${ayahN}]`
  try {
    await navigator.clipboard.writeText(payload)
    toast('تم نسخ الآية ✓')
    return true
  } catch {
    // بديل: textarea + execCommand (يعمل حتى إن رُفضت Clipboard API)
    try {
      const ta = document.createElement('textarea')
      ta.value = payload
      ta.style.cssText = 'position:fixed;top:-999px;opacity:0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      toast(ok ? 'تم نسخ الآية ✓' : 'تعذّر النسخ')
      return ok
    } catch {
      toast('تعذّر النسخ')
      return false
    }
  }
}

/** مشاركة الآية عبر النظام، أو نسخها كبديل */
export async function shareAyah(surahName: string, ayahN: number, text: string) {
  const payload = `﴿${text}﴾\n[${surahName}: ${ayahN}]`
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: `${surahName} — الآية ${ayahN}`, text: payload })
      return true
    } catch {
      return false
    }
  }
  return copyAyah(surahName, ayahN, text)
}
