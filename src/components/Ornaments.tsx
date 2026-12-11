/** زخرفة الركن الذهبي — تُستخدم في الإطارات */
export function Corner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M2 38V14C2 7.4 7.4 2 14 2h24"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M8 38V17c0-5 4-9 9-9h21"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.55"
      />
      <path
        d="M20 2c3 3.5 3 7.5 0 11M2 20c3.5 3 7.5 3 11 0"
        stroke="currentColor"
        strokeWidth="1"
        opacity="0.8"
      />
      <circle cx="14" cy="14" r="2.6" fill="currentColor" opacity="0.9" />
      <path d="M26 6l1.6 3.4L31 11l-3.4 1.6L26 16l-1.6-3.4L21 11l3.4-1.6z" fill="currentColor" opacity="0.75" />
    </svg>
  )
}

/** ميدالية رقم الآية — نجمة ثمانية بداخلها الرقم */
export function AyahMedallion({ n, uid }: { n: number; uid?: string }) {
  const id = `am-${uid ?? n}`
  const points = (r: number, off = 0) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (Math.PI / 4) * i - Math.PI / 8 + off
      return `${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`
    }).join(' ')

  return (
    <svg className="ayah-mark" viewBox="0 0 100 100" aria-label={`آية ${n}`} role="img">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f7e9c2" />
          <stop offset="45%" stopColor="#d6b25c" />
          <stop offset="100%" stopColor="#9a7526" />
        </linearGradient>
      </defs>
      <polygon points={points(48)} fill={`url(#${id})`} opacity="0.95" />
      <polygon points={points(36, Math.PI / 8)} fill="#0a1322" />
      <circle cx="50" cy="50" r="30" fill="none" stroke={`url(#${id})`} strokeWidth="2" />
      <text
        x="50"
        y="51"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#f7e9c2"
        fontSize={n > 99 ? 30 : 36}
        fontFamily="'Plex Arabic', sans-serif"
        fontWeight="600"
      >
        {n}
      </text>
    </svg>
  )
}

/** فاصل زخرفي ذهبي */
export function Divider() {
  return (
    <div className="divider" aria-hidden="true">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="currentColor">
        <path d="M13 0l2.6 7.4L23 10l-7.4 2.6L13 20l-2.6-7.4L3 10l7.4-2.6z" opacity="0.9" />
        <circle cx="13" cy="13" r="2" fill="#050a14" />
      </svg>
    </div>
  )
}

/** شعار المصحف في الشريط العلوي */
export function BrandMark() {
  return (
    <svg width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden="true">
      <path
        d="M20 6c-4-3-9-4-14-4v28c5 0 10 1 14 4 4-3 9-4 14-4V2c-5 0-10 1-14 4z"
        stroke="#d6b25c"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="rgba(214,178,92,0.12)"
      />
      <path d="M20 6v28" stroke="#d6b25c" strokeWidth="1.4" opacity="0.7" />
      <path d="M11 12c2.5.8 5 .8 7.5 0M11 18c2.5.8 5 .8 7.5 0" stroke="#1f8f74" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  )
}
