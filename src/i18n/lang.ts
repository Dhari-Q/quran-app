import { getLocale } from './locales'

/** لغة الواجهة الحالية — مخزن بسيط بلا React تستخدمه الدوال المساعدة (مثل ar()) */
export type Lang = string

let lang: Lang = 'ar'

export function getLang(): Lang {
  return lang
}

export function setLangStore(l: Lang): void {
  lang = l
}

/** اتجاه اللغة الحالية — تُبنى عليه الأرقام وقلب الصفحات */
export function getDir(): 'rtl' | 'ltr' {
  return getLocale(lang).dir
}
