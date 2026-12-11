import { Link } from 'react-router-dom'
import type { SurahMeta } from '../types'
import { AyahMedallion } from './Ornaments'
import { ar } from '../lib/format'

const REVELATION: Record<string, string> = { Meccan: 'مكية', Medinan: 'مدنية' }

export function SurahCard({ s }: { s: SurahMeta }) {
  return (
    <Link to={`/surah/${s.number}`} className="surah-card">
      <span className="surah-num">
        <AyahMedallion n={s.number} />
      </span>
      <span className="surah-body">
        <span className="surah-name">{s.name}</span>
        <span className="surah-en">{s.englishName} — {s.englishNameTranslation}</span>
        <span className="surah-meta">
          <span className="tag">{ar(s.numberOfAyahs)} آية</span>
          <span className="tag">{REVELATION[s.revelationType] ?? s.revelationType}</span>
        </span>
      </span>
    </Link>
  )
}
