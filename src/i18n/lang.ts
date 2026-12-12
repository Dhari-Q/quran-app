/** لغة الواجهة الحالية — مخزن بسيط بلا React تستخدمه الدوال المساعدة (مثل ar()) */
export type Lang = 'ar' | 'en'

let lang: Lang = 'ar'

export function getLang(): Lang {
  return lang
}

export function setLangStore(l: Lang): void {
  lang = l
}
