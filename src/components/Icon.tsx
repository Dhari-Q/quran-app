import type { ReactNode, SVGProps } from 'react'
import { useI18n } from '../i18n/core'

/** مجموعة أيقونات خطية موحّدة (SVG) بدل الرموز التعبيرية */
export type IconName =
  | 'menu'
  | 'search'
  | 'close'
  | 'check'
  | 'chevronDown'
  | 'chevronUp'
  | 'arrowLeft'
  | 'arrowRight'
  | 'external'
  | 'globe'
  | 'moon'
  | 'sun'
  | 'bookOpen'
  | 'home'
  | 'layers'
  | 'mosque'
  | 'calendar'
  | 'beads'
  | 'note'
  | 'bookmark'
  | 'storage'
  | 'scales'
  | 'play'
  | 'pause'
  | 'prev'
  | 'next'
  | 'copy'
  | 'share'
  | 'image'
  | 'clock'
  | 'download'
  | 'upload'
  | 'trash'
  | 'refresh'
  | 'eye'
  | 'eyeOff'
  | 'loader'
  | 'warning'
  | 'lock'
  | 'library'
  | 'headphones'
  | 'type'
  | 'code'
  | 'info'
  | 'locate'
  | 'compass'
  | 'bell'
  | 'reset'
  | 'plus'
  | 'minus'

const ICONS: Record<IconName, ReactNode> = {
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  chevronDown: <path d="M6 9l6 6 6-6" />,
  chevronUp: <path d="M6 15l6-6 6 6" />,
  arrowLeft: (
    <>
      <path d="M19 12H5" />
      <path d="M11 6l-6 6 6 6" />
    </>
  ),
  arrowRight: (
    <>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </>
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  bookOpen: (
    <>
      <path d="M12 6c-2-1.5-4.5-2-8-2v14c3.5 0 6 .5 8 2 2-1.5 4.5-2 8-2V4c-3.5 0-6 .5-8 2z" />
      <path d="M12 6v14" />
    </>
  ),
  home: (
    <>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
      <path d="M10 20v-6h4v6" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5 9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  mosque: (
    <>
      <path d="M4 20h16" />
      <path d="M6 20v-7a6 6 0 0 1 12 0v7" />
      <path d="M10 20v-4a2 2 0 0 1 4 0v4" />
      <path d="M12 4v3M4 10h2M18 10h2" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M8 3v4M16 3v4M3 10h18" />
    </>
  ),
  beads: (
    <>
      <circle cx="12" cy="6" r="2" />
      <circle cx="18" cy="9" r="2" />
      <circle cx="18" cy="15" r="2" />
      <circle cx="12" cy="18" r="2" />
      <circle cx="6" cy="15" r="2" />
      <circle cx="6" cy="9" r="2" />
      <path d="M12 20v1.5" />
    </>
  ),
  note: (
    <>
      <path d="M5 4h14v16H5z" />
      <path d="M8 9h8M8 13h8M8 17h5" />
    </>
  ),
  bookmark: <path d="M6 4h12v17l-6-4-6 4V4z" />,
  storage: (
    <>
      <ellipse cx="12" cy="6" rx="8" ry="3" />
      <path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6" />
      <path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
    </>
  ),
  scales: (
    <>
      <path d="M12 3v18M7 21h10M5 7h14" />
      <path d="M6 7l-3 6a3 3 0 0 0 6 0L6 7zM18 7l-3 6a3 3 0 0 0 6 0l-3-6z" />
    </>
  ),
  play: <path d="M8 5l11 7-11 7V5z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
      <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  prev: (
    <>
      <path d="M19 20L9 12l10-8v16z" fill="currentColor" stroke="none" />
      <path d="M5 5v14" />
    </>
  ),
  next: (
    <>
      <path d="M5 4l10 8-10 8V4z" fill="currentColor" stroke="none" />
      <path d="M19 5v14" />
    </>
  ),
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.6 10.5l6.8-4M8.6 13.5l6.8 4" />
    </>
  ),
  image: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="8.5" cy="9.5" r="1.5" />
      <path d="M21 16l-5-5-8 8" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  download: (
    <>
      <path d="M12 4v11" />
      <path d="M7 11l5 5 5-5" />
      <path d="M4 20h16" />
    </>
  ),
  upload: (
    <>
      <path d="M12 20V9" />
      <path d="M7 13l5-5 5 5" />
      <path d="M4 4h16" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.9-3M4 5v4h4" />
      <path d="M4 13a8 8 0 0 0 14.9 3M20 19v-4h-4" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  eyeOff: (
    <>
      <path d="M3 3l18 18" />
      <path d="M10.6 5.2A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.7A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.3-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </>
  ),
  loader: <path d="M12 3a9 9 0 1 0 9 9" />,
  warning: (
    <>
      <path d="M12 3l10 18H2L12 3z" />
      <path d="M12 9v5M12 17.5v.5" />
    </>
  ),
  lock: (
    <>
      <rect x="4" y="10" width="16" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </>
  ),
  library: (
    <>
      <path d="M4 5h4v15H4zM10 3h4v17h-4z" />
      <path d="M16 6l3.5-1L22 19l-3.5 1z" />
    </>
  ),
  headphones: (
    <>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <rect x="2.5" y="14" width="4.5" height="7" rx="1.5" />
      <rect x="17" y="14" width="4.5" height="7" rx="1.5" />
    </>
  ),
  type: <path d="M4 6V4h16v2M12 4v16M8 20h8" />,
  code: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13 4l-2 16" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
  locate: (
    <>
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </>
  ),
  reset: (
    <>
      <path d="M4 5v5h5" />
      <path d="M4.6 10A8 8 0 1 1 6 16.5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
}

export function Icon({
  name,
  size = 18,
  className = '',
  ...rest
}: { name: IconName; size?: number; className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      className={`icon-svg${name === 'external' ? ' icon-external' : ''}${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {ICONS[name]}
    </svg>
  )
}

/** سهم متوافق مع اتجاه الواجهة: forward = التالي/المتابعة، back = الرجوع/السابق */
export function Arrow({
  dir = 'forward',
  size = 16,
  className = '',
}: {
  dir?: 'forward' | 'back'
  size?: number
  className?: string
}) {
  const { dir: uiDir } = useI18n()
  const rtl = uiDir === 'rtl'
  const name: IconName = dir === 'forward' ? (rtl ? 'arrowLeft' : 'arrowRight') : rtl ? 'arrowRight' : 'arrowLeft'
  return <Icon name={name} size={size} className={`dir-arrow ${className}`.trim()} />
}
