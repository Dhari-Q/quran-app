import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { TAFSIRS, TRANSLATED_TAFSIRS } from '../lib/tafsirs'
import { RECITERS } from '../lib/reciters'
import { TRANSLATIONS } from '../lib/translations'
import { useI18n } from '../i18n/core'
import { Arrow, Icon } from '../components/Icon'
import type { DictKey } from '../i18n/dict'

interface TafsirMeta {
  noteKey: DictKey
  srcKey: DictKey
  url: string
}

const QURAN_COM: Omit<TafsirMeta, 'noteKey'> = { srcKey: 'sources.srcQuranCom', url: 'https://quran.com' }
const ALQURAN_CLOUD: Omit<TafsirMeta, 'noteKey'> = { srcKey: 'sources.srcAlquranCloud', url: 'https://alquran.cloud' }
const QURAN_ENC: Omit<TafsirMeta, 'noteKey'> = { srcKey: 'sources.srcQuranEnc', url: 'https://quranenc.com' }

const TAFSIR_META: Record<string, TafsirMeta> = {
  qurtubi: { ...QURAN_COM, noteKey: 'sources.tafsirNoteQurtubi' },
  ibnkathir: { ...QURAN_COM, noteKey: 'sources.tafsirNoteIbnkathir' },
  saadi: { ...QURAN_COM, noteKey: 'sources.tafsirNoteSaadi' },
  muyassar: { ...ALQURAN_CLOUD, noteKey: 'sources.tafsirNoteMuyassar' },
  baghawi: { ...ALQURAN_CLOUD, noteKey: 'sources.tafsirNoteBaghawi' },
  ...Object.fromEntries(
    TRANSLATED_TAFSIRS.map((tf) => [
      tf.slug,
      {
        ...QURAN_ENC,
        noteKey: tf.slug.startsWith('mukhtasar')
          ? ('sources.tafsirNoteMukhtasar' as const)
          : ('sources.tafsirNoteSaadiTranslated' as const),
      },
    ]),
  ),
}

const uniqueNames = (names: string[]) => [...new Set(names)]

const TAFSIR_RIGHTS = uniqueNames(TAFSIRS.map((tf) => tf.author))
const TRANSLATION_RIGHTS = uniqueNames(TRANSLATIONS.map((tr) => tr.author))
const RECITER_RIGHTS = uniqueNames(RECITERS.map((r) => r.name))

/** أسماء أصحاب الحقوق والجهات — تُشتق من سجلات التفاسير والترجمات والقرّاء، وتُعرض بخط صغير في بطاقة «أصحاب الحقوق» */
const RIGHTS_ROWS: Array<{ labelKey: DictKey; names: string }> = [
  { labelKey: 'sources.quranTitle', names: 'Tanzil.net (مشروع تنزيل) · alquran.cloud (Islamic Network)' },
  {
    labelKey: 'sources.tafsirTitle',
    names: `${TAFSIR_RIGHTS.join(' · ')} · QuranEnc · quran.com · alquran.cloud`,
  },
  {
    labelKey: 'sources.transTitle',
    names: `${TRANSLATION_RIGHTS.join(' · ')} · alquran.cloud`,
  },
  {
    labelKey: 'sources.reciteTitle',
    names: `${RECITER_RIGHTS.join(' · ')} · quranicaudio.com · islamic.network · quran.com (QDC)`,
  },
  { labelKey: 'sources.prayerTitle', names: 'Batoul Apps — adhan-js (MIT)' },
  { labelKey: 'sources.adhkarTitle', names: 'سعيد بن علي بن وهف القحطاني — «حصن المسلم» · دار الوطن للنشر' },
  {
    labelKey: 'sources.fontsTitle',
    names:
      'Amiri & Amiri Quran — Khaled Hosny / Amiri Project · IBM Plex Sans Arabic — IBM · Fontsource · SIL Open Font License 1.1',
  },
  {
    labelKey: 'sources.ossTitle',
    names:
      'React & React DOM — Meta Platforms, Inc. · React Router — Shopify · Vite & Vitest — VoidZero · TypeScript & Playwright — Microsoft · ESLint & Prettier — contributors · adhan-js — Batoul Apps',
  },
]

export default function Sources() {
  const { t, dir } = useI18n()

  useEffect(() => {
    document.title = t('app.sourcesDocTitle')
    window.scrollTo({ top: 0 })
  }, [t])

  const join = dir === 'rtl' ? '، ' : ', '
  const reciters = RECITERS.map((r) => r.name).join(join)

  return (
    <div className="container feature-page sources-page">
      <div className="feature-nav">
        <Link className="btn ghost" to="/">
          <Arrow dir="back" size={15} />
          <span>{t('app.index')}</span>
        </Link>
      </div>

      <header className="feature-head">
        <h2>{t('sources.title')}</h2>
        <p className="sub">{t('sources.sub')}</p>
      </header>

      <section className="feature-card source-card privacy-card">
        <h3>
          <Icon name="lock" size={18} /> {t('sources.privacyTitle')}
        </h3>
        <p>{t('sources.privacyText')}</p>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="bookOpen" size={18} /> {t('sources.quranTitle')}
        </h3>
        <p>{t('sources.quranText')}</p>
        <div className="source-links">
          <a href="https://tanzil.net" target="_blank" rel="noreferrer">
            tanzil.net
          </a>
          <a href="https://alquran.cloud" target="_blank" rel="noreferrer">
            alquran.cloud
          </a>
        </div>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="library" size={18} /> {t('sources.tafsirTitle')}
        </h3>
        <p>{t('sources.tafsirText')}</p>
        <ul className="source-list">
          {TAFSIRS.map((tf) => {
            const meta = TAFSIR_META[tf.slug]
            return (
              <li key={tf.slug}>
                <div>
                  <b lang={tf.lang} dir={tf.dir}>
                    {tf.full}
                  </b>{' '}
                  — {tf.author}
                </div>
                <div className="source-meta">
                  {meta && <span className="badge">{t(meta.noteKey)}</span>}
                  {meta && (
                    <a href={meta.url} target="_blank" rel="noreferrer">
                      {t(meta.srcKey)}
                    </a>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="globe" size={18} /> {t('sources.transTitle')}
        </h3>
        <p>{t('sources.transText')}</p>
        <ul className="source-list">
          {TRANSLATIONS.map((tr) => (
            <li key={tr.slug}>
              <div>
                <b lang={tr.code} dir={tr.dir}>
                  {tr.label}
                </b>{' '}
                — {tr.author}
              </div>
              <div className="source-meta">
                <span className="badge">
                  {t('sources.transEdition')}: {tr.edition}
                </span>
                <a href="https://alquran.cloud" target="_blank" rel="noreferrer">
                  {t('sources.srcAlquranCloud')}
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="headphones" size={18} /> {t('sources.reciteTitle')}
        </h3>
        <p>{t('sources.reciteText')}</p>
        <p className="muted">
          {t('sources.recitersLabel')} {reciters}
        </p>
        <div className="source-links">
          <a href="https://quranicaudio.com" target="_blank" rel="noreferrer">
            quranicaudio.com
          </a>
          <a href="https://islamic.network" target="_blank" rel="noreferrer">
            islamic.network
          </a>
        </div>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="mosque" size={18} /> {t('sources.prayerTitle')}
        </h3>
        <p>{t('sources.prayerText')}</p>
        <div className="source-links">
          <a href="https://github.com/batoulapps/adhan-js" target="_blank" rel="noreferrer">
            adhan-js (MIT)
          </a>
        </div>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="beads" size={18} /> {t('sources.adhkarTitle')}
        </h3>
        <p>{t('sources.adhkarText')}</p>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="type" size={18} /> {t('sources.fontsTitle')}
        </h3>
        <p>{t('sources.fontsText')}</p>
        <div className="source-links">
          <a href="https://fontsource.org" target="_blank" rel="noreferrer">
            fontsource.org
          </a>
        </div>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="code" size={18} /> {t('sources.ossTitle')}
        </h3>
        <p>{t('sources.ossText')}</p>
        <div className="source-links">
          <a href="https://github.com/dhariq/quran-app" target="_blank" rel="noreferrer">
            {t('sources.github')} <Icon name="external" size={14} />
          </a>
        </div>
      </section>

      <section className="feature-card source-card">
        <h3>
          <Icon name="scales" size={18} /> {t('sources.licenseTitle')}
        </h3>
        <p>{t('sources.licenseText')}</p>
      </section>

      <section className="feature-card source-card rights-card">
        <h3>
          <Icon name="info" size={18} /> {t('sources.rightsTitle')}
        </h3>
        <p>{t('sources.rightsText')}</p>
        <div className="rights-names">
          {RIGHTS_ROWS.map((row) => (
            <div key={row.labelKey}>
              <b>{t(row.labelKey)}:</b> {row.names}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
