import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { AR, EN, type DictKey } from './dict'
import { setLangStore, type Lang } from './lang'

const LANG_KEY = 'quran.lang.v1'

interface I18nCtx {
  lang: Lang
  dir: 'rtl' | 'ltr'
  /** ترجمة مفتاح من القاموس مع تمرير المتغيرات {اسم} */
  t: (key: DictKey, vars?: Record<string, string | number>) => string
  setLang: (l: Lang) => void
  toggleLang: () => void
}

const Ctx = createContext<I18nCtx | null>(null)

function readStored(): Lang {
  try {
    const v = localStorage.getItem(LANG_KEY)
    if (v === 'ar' || v === 'en') return v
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

  const dir = lang === 'ar' ? 'rtl' : 'ltr'

  // تحديث المخزن أثناء الرسم (قبل رسم الأبناء) كي تتوافق الأرقام فوراً
  setLangStore(lang)

  useEffect(() => {
    setLangStore(lang)
    document.documentElement.lang = lang
    document.documentElement.dir = dir
    document.title = lang === 'ar' ? 'المصحف الشريف' : 'The Noble Quran'
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* تجاهل */
    }
  }, [lang, dir])

  const t = useCallback(
    (key: DictKey, vars?: Record<string, string | number>) => {
      let s: string = lang === 'en' ? (EN[key] ?? AR[key]) : AR[key]
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          s = s.split(`{${k}}`).join(String(v))
        }
      }
      return s
    },
    [lang],
  )

  const value = useMemo<I18nCtx>(
    () => ({
      lang,
      dir,
      t,
      setLang: setLangState,
      toggleLang: () => setLangState((l) => (l === 'ar' ? 'en' : 'ar')),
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
