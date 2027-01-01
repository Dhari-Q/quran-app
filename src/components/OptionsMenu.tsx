import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Icon } from './Icon'

/**
 * قائمة خيارات مخفية (☰) — تجمع الخيارات الثانوية كي يبقى الشريط نظيفاً.
 * تُغلق بالنقر خارجها أو بمفتاح Esc، وتمرّر دالة الإغلاق للمحتوى
 * عبر render-prop: {(close) => <button onClick={close}>…</button>}
 */
export function OptionsMenu({
  label,
  children,
  className = '',
}: {
  label: string
  children: ReactNode | ((close: () => void) => ReactNode)
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const close = () => setOpen(false)

  return (
    <div className={`menu-wrap ${className}`} ref={wrapRef}>
      <button
        className="btn ghost menu-btn"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((o) => !o)}
      >
        <Icon name="menu" size={20} />
      </button>
      {open && (
        <div className="menu-pop" role="menu">
          {typeof children === 'function' ? children(close) : children}
        </div>
      )}
    </div>
  )
}
