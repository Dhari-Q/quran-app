import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadQuran, loadSurahs, loadTafsirAll, loadTranslation, TAFSIR_MISSING } from '../lib/data'
import {
  addRecentSearch,
  clearRecentSearches,
  getLastPage,
  getLastRead,
  getPrefs,
  getRecentSearches,
  setPrefs,
} from '../lib/store'
import { ARABIC_TAFSIRS, TAFSIRS, TRANSLATED_TAFSIRS } from '../lib/tafsirs'
import { TRANSLATIONS, getTranslation } from '../lib/translations'
import type { QuranData, SurahMeta } from '../types'
import { ar } from '../lib/format'
import { SearchEngine, type ResultHit } from '../lib/searchEngine'
import { Icon, Arrow } from '../components/Icon'
import { useI18n } from '../i18n/core'

const SUGGESTIONS = ['الرَّحْمَن', 'التَّوْبَة', 'يَوْمِ الْقِيَامَة', 'الصَّبْر', 'الجَنَّة', 'الصَّلَاة']
const TAFSIR_SUGGESTIONS: Record<string, string[]> = {
  ar: ['الرحمن', 'التقوى', 'الصبر', 'الإخلاص', 'الجنة', 'التوبة'],
  en: ['mercy', 'patience', 'paradise', 'prayer', 'thanks'],
  fr: ['miséricorde', 'patience', 'paradis', 'prière'],
  es: ['misericordia', 'paciencia', 'paraíso', 'oración'],
  id: ['rahmat', 'sabar', 'surga', 'salat', 'doa'],
  bn: ['রহমত', 'ধৈর্য', 'জান্নাত', 'ক্ষমা', 'সালাত'],
  tr: ['rahmet', 'sabır', 'cennet', 'namaz', 'dua'],
  ru: ['милость', 'терпение', 'рай', 'намаз'],
  ur: ['رحمت', 'صبر', 'جنت', 'نماز', 'دعا'],
}
const TRANSLATION_SUGGESTIONS: Record<string, string[]> = {
  en: ['mercy', 'patience', 'paradise', 'prayer', 'thanks'],
  fr: ['miséricorde', 'patience', 'paradis', 'prière'],
  es: ['misericordia', 'paciencia', 'paraíso', 'oración'],
  id: ['rahmat', 'sabar', 'surga', 'shalat'],
  ms: ['rahmat', 'sabar', 'syurga', 'doa'],
  tr: ['rahmet', 'sabır', 'cennet', 'namaz'],
  ru: ['милость', 'терпение', 'рай', 'молитва'],
  ur: ['رحمت', 'صبر', 'جنت', 'نماز'],
  bn: ['রহমত', 'ধৈর্য', 'জান্নাত', 'ক্ষমা'],
}
const SKIP_TEXTS = [TAFSIR_MISSING]

type Mode = 'quran' | 'tafsir' | 'translation'

function TafsirOptions() {
  const { t } = useI18n()
  return (
    <>
      <optgroup label={t('tafsir.groupArabic')}>
        {ARABIC_TAFSIRS.map((x) => (
          <option key={x.slug} value={x.slug}>
            {x.name}
          </option>
        ))}
      </optgroup>
      <optgroup label={t('tafsir.groupTranslated')}>
        {TRANSLATED_TAFSIRS.map((x) => (
          <option key={x.slug} value={x.slug}>
            {x.name}
          </option>
        ))}
      </optgroup>
    </>
  )
}

export default function Search() {
  const { t, lang } = useI18n()
  const [engine, setEngine] = useState<SearchEngine | null>(null)
  const [mode, setMode] = useState<Mode>('quran')
  const [query, setQuery] = useState('')
  const [recents, setRecents] = useState<string[]>(() => getRecentSearches())
  const [last] = useState(() => getLastRead())
  const [lastPage] = useState(() => getLastPage())
  const [debounced, setDebounced] = useState('')
  const [quran, setQuran] = useState<QuranData | null>(null)
  const [quranReady, setQuranReady] = useState(false)
  const [surahs, setSurahs] = useState<SurahMeta[]>([])
  const [error, setError] = useState('')
  const [hits, setHits] = useState<ResultHit[]>([])
  const [searching, setSearching] = useState(false)
  const [tafsirSlug, setTafsirSlug] = useState(() => {
    const p = getPrefs().tafsir
    return TAFSIRS.some((x) => x.slug === p) ? p : TAFSIRS[0].slug
  })
  const [tafsirReadySlug, setTafsirReadySlug] = useState('')
  const [tafsirLoading, setTafsirLoading] = useState(false)
  const [tafsirProgress, setTafsirProgress] = useState(0)
  const [tafsirError, setTafsirError] = useState('')
  const [transSlug, setTransSlug] = useState(() => {
    const p = getPrefs().translation
    return getTranslation(p) ? p : TRANSLATIONS[0].slug
  })
  const [transAll, setTransAll] = useState(false)
  const [transReadySlug, setTransReadySlug] = useState('')
  const [allTransReady, setAllTransReady] = useState(false)
  const [transLoading, setTransLoading] = useState(false)
  const [transError, setTransError] = useState('')
  const builtTafsirs = useRef(new Set<string>())
  const builtTrans = useRef(new Set<string>())
  const inputRef = useRef<HTMLInputElement>(null)

  // محرّك البحث في الخلفية (Web Worker) — يُنشأ عند فتح الصفحة ويُغلق عند مغادرتها
  useEffect(() => {
    const e = new SearchEngine()
    setEngine(e)
    return () => {
      e.dispose()
    }
  }, [])

  useEffect(() => {
    inputRef.current?.focus()
    let alive = true
    Promise.all([loadQuran(), loadSurahs()])
      .then(([q, s]) => {
        if (!alive) return
        setQuran(q)
        setSurahs(s)
      })
      .catch((e) => alive && setError(e.message))
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    document.title = t('app.searchDocTitle')
  }, [t])

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query), 180)
    return () => window.clearTimeout(timer)
  }, [query])

  // بناء فهرس القرآن في العامل الخلفي
  useEffect(() => {
    if (!engine || !quran) return
    let alive = true
    engine
      .buildQuran(quran)
      .then(() => {
        if (alive) setQuranReady(true)
      })
      .catch((e: unknown) => {
        if (alive) setError(e instanceof Error ? e.message : String(e))
      })
    return () => {
      alive = false
    }
  }, [engine, quran])

  const longEnough = debounced.trim().length >= 2
  const wantTafsir = mode === 'tafsir' && longEnough
  const wantTrans = mode === 'translation' && longEnough

  // تحميل التفسير المختار وفهرسته في العامل الخلفي (يبدأ عند الكتابة فقط)
  useEffect(() => {
    if (!wantTafsir || !engine || tafsirReadySlug === tafsirSlug) return
    if (builtTafsirs.current.has(tafsirSlug)) {
      setTafsirReadySlug(tafsirSlug)
      setTafsirError('')
      setTafsirLoading(false)
      return
    }
    let alive = true
    setTafsirError('')
    setTafsirLoading(true)
    setTafsirProgress(0)
    loadTafsirAll(tafsirSlug, (done) => {
      if (alive) setTafsirProgress(done)
    })
      .then(async (data) => {
        await engine.buildTafsir(tafsirSlug, data, SKIP_TEXTS)
        builtTafsirs.current.add(tafsirSlug)
        if (alive) setTafsirReadySlug(tafsirSlug)
      })
      .catch((e: unknown) => {
        if (alive) setTafsirError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => {
        if (alive) setTafsirLoading(false)
      })
    return () => {
      alive = false
    }
  }, [wantTafsir, engine, tafsirSlug, tafsirReadySlug])

  // تحميل الترجمة المختارة (أو جميع الترجمات) وفهرستها في العامل الخلفي
  useEffect(() => {
    if (!wantTrans || !engine) return
    if (transAll) {
      if (allTransReady) return
      let alive = true
      setTransError('')
      setTransLoading(true)
      ;(async () => {
        for (const tr of TRANSLATIONS) {
          if (builtTrans.current.has(tr.slug)) continue
          const data = await loadTranslation(tr.slug)
          await engine.buildTranslation(tr.slug, data)
          builtTrans.current.add(tr.slug)
        }
      })()
        .then(() => {
          if (alive) setAllTransReady(true)
        })
        .catch((e: unknown) => {
          if (alive) setTransError(e instanceof Error ? e.message : String(e))
        })
        .finally(() => {
          if (alive) setTransLoading(false)
        })
      return () => {
        alive = false
      }
    }
    if (transReadySlug === transSlug) return
    if (builtTrans.current.has(transSlug)) {
      setTransReadySlug(transSlug)
      setTransError('')
      setTransLoading(false)
      return
    }
    let alive = true
    setTransError('')
    setTransLoading(true)
    loadTranslation(transSlug)
      .then(async (data) => {
        await engine.buildTranslation(transSlug, data)
        builtTrans.current.add(transSlug)
        if (alive) setTransReadySlug(transSlug)
      })
      .catch((e: unknown) => {
        if (alive) setTransError(e instanceof Error ? e.message : String(e))
      })
      .finally(() => {
        if (alive) setTransLoading(false)
      })
    return () => {
      alive = false
    }
  }, [wantTrans, transAll, transSlug, transReadySlug, allTransReady, engine])

  // البحث غير المتزامن في العامل — تُهمَل الردود القديمة عند تغيّر الاستعلام
  useEffect(() => {
    if (!longEnough) {
      setHits([])
      setSearching(false)
      return
    }
    if (!engine) return
    const ready =
      mode === 'quran'
        ? quranReady
        : mode === 'tafsir'
          ? tafsirReadySlug === tafsirSlug
          : transAll
            ? allTransReady
            : transReadySlug === transSlug
    if (!ready) {
      setHits([])
      setSearching(false)
      return
    }
    let stale = false
    setSearching(true)
    let job: Promise<ResultHit[]>
    if (mode === 'quran') job = engine.searchQuran(debounced)
    else if (mode === 'tafsir') job = engine.searchTafsir(tafsirSlug, debounced)
    else if (transAll)
      job = engine.searchAllTranslations(
        TRANSLATIONS.map((tr) => tr.slug),
        debounced,
      )
    else job = engine.searchTranslation(transSlug, debounced)
    job
      .then((result) => {
        if (stale) return
        setHits(result)
        setSearching(false)
      })
      .catch((e: unknown) => {
        if (stale) return
        setHits([])
        setSearching(false)
        const message = e instanceof Error ? e.message : String(e)
        if (mode === 'tafsir') setTafsirError(message)
        else if (mode === 'translation') setTransError(message)
        else setError(message)
      })
    return () => {
      stale = true
    }
  }, [
    engine,
    mode,
    longEnough,
    debounced,
    quranReady,
    tafsirReadySlug,
    tafsirSlug,
    transAll,
    allTransReady,
    transReadySlug,
    transSlug,
  ])

  const surahName = (n: number) => surahs[n - 1]?.name ?? t('search.surahFallback', { n })
  const tooShort = debounced.trim().length === 1
  const tafsirDef = TAFSIRS.find((x) => x.slug === tafsirSlug) ?? TAFSIRS[0]
  const tafsirReady = tafsirReadySlug === tafsirSlug
  const transDef = getTranslation(transSlug) ?? TRANSLATIONS[0]
  const transReady = transAll ? allTransReady : transReadySlug === transSlug
  const uiTrans = TRANSLATIONS.find((x) => x.code === lang) ?? getTranslation('en-sahih') ?? TRANSLATIONS[0]

  const showCount =
    longEnough &&
    !searching &&
    (mode === 'quran'
      ? quranReady && !error
      : mode === 'tafsir'
        ? tafsirReady && !tafsirLoading && !tafsirError
        : transReady && !transLoading && !transError)

  const subtitle =
    mode === 'quran'
      ? t('search.subtitle', { count: t('home.ayahCount', { n: ar(6236) }) })
      : mode === 'tafsir'
        ? t('search.subtitleTafsir')
        : t('search.subtitleTranslation')
  const placeholder =
    mode === 'quran'
      ? t('search.placeholder')
      : mode === 'tafsir'
        ? t('search.tafsirPlaceholder')
        : t('search.translationPlaceholder')
  const suggestions =
    mode === 'quran'
      ? SUGGESTIONS
      : mode === 'tafsir'
        ? (TAFSIR_SUGGESTIONS[tafsirDef.lang] ?? TAFSIR_SUGGESTIONS.ar)
        : (TRANSLATION_SUGGESTIONS[(transAll ? uiTrans : transDef).code] ?? TRANSLATION_SUGGESTIONS.en)

  const pickTafsir = (slug: string) => {
    setTafsirSlug(slug)
    setPrefs({ tafsir: slug })
  }

  const lastSurah = last && surahs[last.surah - 1] ? surahs[last.surah - 1] : null

  const rememberSearch = (value: string) => {
    addRecentSearch(value)
    setRecents(getRecentSearches())
  }

  const clearRecents = () => {
    clearRecentSearches()
    setRecents([])
  }

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim().length >= 2) rememberSearch(query)
  }

  const loadErrorName = transAll ? t('search.translationAll') : transDef.label
  const loadingName = transAll ? t('search.translationAll') : `${transDef.label} — ${transDef.author}`

  return (
    <div className="container">
      <header className="search-page-head">
        <h1>{t('search.title')}</h1>
        <p>{subtitle}</p>
      </header>

      <div className="mode-tabs" role="tablist" aria-label={t('search.modeAria')}>
        <button
          role="tab"
          aria-selected={mode === 'quran'}
          className={mode === 'quran' ? 'on' : ''}
          onClick={() => setMode('quran')}
        >
          {t('search.modeQuran')}
        </button>
        <button
          role="tab"
          aria-selected={mode === 'tafsir'}
          className={mode === 'tafsir' ? 'on' : ''}
          onClick={() => setMode('tafsir')}
        >
          {t('search.modeTafsir')}
        </button>
        <button
          role="tab"
          aria-selected={mode === 'translation'}
          className={mode === 'translation' ? 'on' : ''}
          onClick={() => setMode('translation')}
        >
          {t('search.modeTranslation')}
        </button>
      </div>

      {mode === 'tafsir' && (
        <div className="search-tafsirs search-tafsir-select">
          <select
            className="tafsir-picker"
            aria-label={t('search.tafsirPick')}
            value={tafsirSlug}
            onChange={(e) => pickTafsir(e.target.value)}
          >
            <TafsirOptions />
          </select>
        </div>
      )}

      {mode === 'translation' && (
        <div className="tafsir-select search-tafsirs" role="tablist" aria-label={t('search.translationPick')}>
          <button
            role="tab"
            aria-selected={transAll}
            className={transAll ? 'on' : ''}
            onClick={() => setTransAll(true)}
          >
            {t('search.translationAll')}
          </button>
          {TRANSLATIONS.map((tr) => (
            <button
              key={tr.slug}
              role="tab"
              aria-selected={!transAll && tr.slug === transSlug}
              className={!transAll && tr.slug === transSlug ? 'on' : ''}
              title={`${tr.label} — ${tr.author}`}
              onClick={() => {
                setTransAll(false)
                setTransSlug(tr.slug)
              }}
            >
              {tr.label}
            </button>
          ))}
        </div>
      )}

      <div className="search-wrap">
        <form className="search-field" onSubmit={submitSearch} role="search">
          <Icon name="search" size={18} className="search-icon" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            aria-label={t('app.searchTitle')}
          />
          {query && (
            <button
              type="button"
              className="search-clear"
              onClick={() => setQuery('')}
              aria-label={t('search.clearAria')}
            >
              <Icon name="close" size={16} />
            </button>
          )}
        </form>
      </div>

      <div className="search-suggest">
        {suggestions.map((s) => (
          <button
            key={s}
            className="btn ghost"
            onClick={() => {
              setQuery(s)
              rememberSearch(s)
            }}
          >
            {s}
          </button>
        ))}
      </div>

      {!query.trim() && quranReady && (
        <div className="search-empty">
          {recents.length > 0 && (
            <section className="recent-searches feature-card" aria-label={t('search.recentTitle')}>
              <div className="recent-head">
                <h3>
                  <Icon name="clock" size={15} /> {t('search.recentTitle')}
                </h3>
                <button className="btn ghost recent-clear" onClick={clearRecents}>
                  <Icon name="trash" size={14} />
                  <span>{t('search.recentClear')}</span>
                </button>
              </div>
              <div className="recent-chips">
                {recents.map((r) => (
                  <button key={r} className="chip recent-chip" onClick={() => setQuery(r)}>
                    {r}
                  </button>
                ))}
              </div>
            </section>
          )}
          {lastSurah && last && (
            <section className="resume-shortcut feature-card">
              <div className="resume-shortcut-info">
                <span className="label">{t('home.resumeLabel')}</span>
                <span className="value">
                  {lastSurah.name} — {t('home.ayahOf', { n: ar(last.ayah) })}
                </span>
              </div>
              <div className="cta-row">
                <Link className="btn gold resume-shortcut-link" to={`/surah/${lastSurah.number}?a=${last.ayah}`}>
                  <span>{t('home.resumeBtn')}</span>
                  <Arrow dir="forward" size={15} />
                </Link>
                <Link className="btn resume-shortcut-page" to={`/page/${lastPage || 1}`}>
                  <Icon name="bookOpen" size={15} />
                  <span>{t('home.pageByPage')}</span>
                </Link>
              </div>
            </section>
          )}
        </div>
      )}

      {error && <div className="empty">{t('search.loadError', { error })}</div>}
      {(!quran || !quranReady) && !error && (
        <div className="loading">
          <div className="spinner" />
          {t('search.loading')}
        </div>
      )}

      {quran && tooShort && <div className="empty">{t('search.tooShort')}</div>}

      {wantTafsir && tafsirLoading && (
        <div className="loading">
          <div className="spinner" />
          {t('search.tafsirLoading', { done: ar(tafsirProgress || 1) })}
        </div>
      )}
      {mode === 'tafsir' && tafsirError && (
        <div className="empty">{t('search.tafsirLoadError', { name: tafsirDef.full, error: tafsirError })}</div>
      )}

      {wantTrans && transLoading && (
        <div className="loading">
          <div className="spinner" />
          {t('search.translationLoading', { name: loadingName })}
        </div>
      )}
      {mode === 'translation' && transError && (
        <div className="empty">{t('search.translationLoadError', { name: loadErrorName, error: transError })}</div>
      )}

      {showCount && (
        <div className="search-count">
          {hits.length > 0
            ? hits.length >= 200
              ? t('search.resultsMin')
              : t(hits.length === 1 ? 'search.resultOne' : 'search.resultMany', { n: ar(hits.length) })
            : t('home.noResults')}
        </div>
      )}

      <div className="hit-list">
        {hits.map((h) => {
          const hitTrans = h.transSlug ? (getTranslation(h.transSlug) ?? transDef) : transDef
          const suffix = mode === 'tafsir' ? '&tafsir=1' : mode === 'translation' ? `&translation=${hitTrans.slug}` : ''
          const foreignTafsir = mode === 'tafsir' && tafsirDef.lang !== 'ar'
          return (
            <Link
              key={`${h.surah}:${h.ayah}:${h.transSlug ?? ''}`}
              to={`/surah/${h.surah}?a=${h.ayah}${suffix}`}
              className="hit-card"
              onClick={() => rememberSearch(query)}
            >
              <span className="hit-ref">
                {surahName(h.surah)} — {t('home.ayahOf', { n: ar(h.ayah) })}
                {mode === 'tafsir' && <span className="hit-src"> · {tafsirDef.full}</span>}
                {mode === 'translation' && (
                  <span className="hit-src">
                    {' '}
                    · {hitTrans.label} — {hitTrans.author}
                  </span>
                )}
              </span>
              <span
                className={`hit-text${mode === 'translation' || foreignTafsir ? ' trans' : ''}`}
                dir={mode === 'translation' ? hitTrans.dir : mode === 'tafsir' ? tafsirDef.dir : 'auto'}
                lang={mode === 'translation' ? hitTrans.code : mode === 'tafsir' ? tafsirDef.lang : undefined}
              >
                {h.parts.map((p, i) => (p.hit ? <mark key={i}>{p.text}</mark> : <span key={i}>{p.text}</span>))}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
