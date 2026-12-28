import { Link } from 'react-router-dom'
import type { SurahMeta } from '../types'
import { AyahMedallion } from './Ornaments'
import { ar } from '../lib/format'
import { useI18n } from '../i18n/core'

export function SurahCard({ s }: { s: SurahMeta }) {
  const { t } = useI18n()
  const revelation =
    s.revelationType === 'Meccan'
      ? t('card.meccan')
      : s.revelationType === 'Medinan'
        ? t('card.medinan')
        : s.revelationType
  return (
    <Link to={`/surah/${s.number}`} className="surah-card">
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
      </span>
    </Link>
  )
}
