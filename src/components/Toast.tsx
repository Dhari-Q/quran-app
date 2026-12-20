import { useEffect, useState } from 'react'
import { AR } from '../i18n/dict'
import { getLocale } from '../i18n/locales'
import { getLang } from '../i18n/lang'

let notify: ((msg: string) => void) | null = null

/** ترجمة للدوال خارج React — تعتمد مخزن اللغة العام (مثل ar()) */
export function tt(key: string, vars?: Record<string, string | number>): string {
  const dict = getLocale(getLang()).dict as Record<string, string>
  let s = dict[key] ?? (AR as Record<string, string>)[key] ?? key
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{${k}}`).join(String(v))
    }
  }
  return s
}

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

  // إشعار عند تفعيل نسخة جديدة من التطبيق (بعد أول تحميل فقط)
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    let controlled = !!navigator.serviceWorker.controller
    const onChange = () => {
      if (controlled) setMsg(tt('toast.updated'))
      controlled = true
    }
    navigator.serviceWorker.addEventListener('controllerchange', onChange)
    return () => navigator.serviceWorker.removeEventListener('controllerchange', onChange)
  }, [])

  return (
    <div className={`toast ${msg ? 'on' : ''}`} role="status" aria-live="polite">
      {msg}
    </div>
  )
}

/** رابط مباشر لآية: يفتح السورة عند الآية المطلوبة */
export function ayahLink(surahN: number, ayahN: number): string {
  return `${window.location.origin}${import.meta.env.BASE_URL}surah/${surahN}?a=${ayahN}`
}

/** نسخ نص الآية مع مرجعها ورابطها — مع بديل قديم إن رُفضت الحافظة الآمنة */
export async function copyAyah(surahN: number, surahName: string, ayahN: number, text: string) {
  const payload = `﴿${text}﴾\n[${surahName}: ${ayahN}]\n${ayahLink(surahN, ayahN)}`
  try {
    await navigator.clipboard.writeText(payload)
    toast(tt('toast.copied'))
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
      toast(ok ? tt('toast.copied') : tt('toast.copyFailed'))
      return ok
    } catch {
      toast(tt('toast.copyFailed'))
      return false
    }
  }
}

/** مشاركة الآية عبر النظام، أو نسخها كبديل */
export async function shareAyah(surahN: number, surahName: string, ayahN: number, text: string) {
  const payload = `﴿${text}﴾\n[${surahName}: ${ayahN}]\n${ayahLink(surahN, ayahN)}`
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: tt('toast.shareTitle', { name: surahName, n: ayahN }),
        text: payload,
      })
      return true
    } catch {
      return false
    }
  }
  return copyAyah(surahN, surahName, ayahN, text)
}
