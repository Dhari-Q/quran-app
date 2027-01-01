import { Link } from 'react-router-dom'
import type { SurahMeta } from '../types'
import { AyahMedallion } from './Ornaments'
import { Icon } from './Icon'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'

export function SurahCard({
  s,
  lastRead = null,
  bookmarked = null,
}: {
  s: SurahMeta
  /** رقم آية آخر قراءة في هذه السورة (أو null) */
  lastRead?: number | null
  /** رقم آية محفوظة كعلامة مرجعية في هذه السورة (أو null) */
  bookmarked?: number | null
}) {
  const { t } = useI18n()
  const revelation =
    s.revelationType === 'Meccan'
      ? t('card.meccan')
      : s.revelationType === 'Medinan'
        ? t('card.medinan')
        : s.revelationType
  const marked = lastRead != null || bookmarked != null
  return (
    <Link
      to={`/surah/${s.number}`}
      className={`surah-card${lastRead != null ? ' has-last-read' : ''}${bookmarked != null ? ' is-bookmarked' : ''}`}
      data-last-read={lastRead ?? undefined}
      data-bookmarked={bookmarked ?? undefined}
    >
      {marked && <span className="surah-marker" aria-hidden="true" />}
      <span className="surah-num">
        <AyahMedallion n={s.number} label={t('card.surahNumber', { n: ar(s.number) })} />
      </span>
      <span className="surah-body">
        <span className="surah-name">{s.name}</span>
        <span className="surah-en">
          {s.englishName} — {s.englishNameTranslation}
        </span>
        <span className="surah-meta">
          <span className="tag">{t('card.ayahCount', { n: ar(s.numberOfAyahs) })}</span>
          <span className="tag">{revelation}</span>
        </span>
        {marked && (
          <span className="surah-badges">
            {lastRead != null && (
              <span className="surah-badge last-read">
                <Icon name="bookOpen" size={12} />
                <span>
                  {t('card.lastRead')} · {t('home.ayahOf', { n: ar(lastRead) })}
                </span>
              </span>
            )}
            {bookmarked != null && (
              <span className="surah-badge bookmarked">
                <Icon name="bookmark" size={12} />
                <span>
                  {t('card.bookmarked')} · {t('home.ayahOf', { n: ar(bookmarked) })}
                </span>
              </span>
            )}
          </span>
        )}
      </span>
    </Link>
  )
}
