import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { AR, type DictKey } from './dict'
import { getLocale, isLocale, nextLocale, type Locale } from './locales'
import { setLangStore, type Lang } from './lang'

const LANG_KEY = 'quran.lang.v1'

interface I18nCtx {
  lang: Lang
  dir: 'rtl' | 'ltr'
  /** ترجمة مفتاح من القاموس مع تمرير المتغيرات {اسم} */
  t: (key: DictKey, vars?: Record<string, string | number>) => string
  setLang: (l: Lang) => void
  /** الانتقال إلى اللغة التالية في السجل (زر 🌐) */
  toggleLang: () => void
}

const Ctx = createContext<I18nCtx | null>(null)

function readStored(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY)
    if (v && isLocale(v)) return v
  } catch {
    /* تجاهل */
  }
  return 'ar'
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    const l = readStored()
    // تهيئة المخزن قبل أول رسم كي تعمل الأرقام العربية/الغربية صحيحاً من البداية
    setLangStore(l)
    return l
  })

  const locale: Locale = getLocale(lang)
  const dir = locale.dir

  // تحديث المخزن أثناء الرسم (قبل رسم الأبناء) كي تتوافق الأرقام فوراً
  setLangStore(lang)

  useEffect(() => {
    setLangStore(lang)
    document.documentElement.lang = locale.code
    document.documentElement.dir = dir
    document.title = locale.dict['app.docTitle']
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* تجاهل */
    }
  }, [lang, dir, locale])

  const t = useCallback(
    (key: DictKey, vars?: Record<string, string | number>) => {
      // اللغة الحالية ثم العربية كمرجع لأي مفتاح لم يُترجم بعد
      let s: string = locale.dict[key] ?? AR[key]
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.split(`{${k}}`).join(String(v))
        }
      }
      return s
    },
    [locale],
  )

  const value = useMemo<I18nCtx>(
    () => ({
      lang,
      dir,
      t,
      setLang: setLangState,
      toggleLang: () => setLangState((l) => nextLocale(l).code),
    }),
    [lang, dir, t],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n(): I18nCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useI18n must be used inside <I18nProvider>')
  return c
}

/** اختصار شائع للترجمة فقط */
export function useT(): I18nCtx['t'] {
  return useI18n().t
}
