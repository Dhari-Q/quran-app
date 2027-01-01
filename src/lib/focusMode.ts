import { useEffect } from 'react'

/**
 * وضع التركيز: يُخفي رأس القراءة عند النزول في الصفحة ويُظهره عند الصعود،
 * مع إبقاء شريط التقدم ظاهراً. يتوقف تلقائياً عند انفتاح قائمة/نافذة أو الكتابة في حقل.
 */
export function useFocusMode(paused = false) {
  useEffect(() => {
    if (paused) {
      document.documentElement.classList.remove('topbar-hidden')
      return
    }
    let lastY = window.scrollY
    let hidden = false
    const setHidden = (v: boolean) => {
      if (hidden === v) return
      hidden = v
      document.documentElement.classList.toggle('topbar-hidden', v)
    }
    const onScroll = () => {
      const y = window.scrollY
      const delta = y - lastY
      if (Math.abs(delta) < 6) return
      const menuOpen = document.querySelector('.menu-pop')
      const el = document.activeElement as HTMLElement | null
      const typing =
        !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT' || el.isContentEditable)
      if (menuOpen || typing) {
        lastY = y
        return
      }
      if (delta > 0 && y > 140) setHidden(true)
      else if (delta < 0) setHidden(false)
      lastY = y
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      document.documentElement.classList.remove('topbar-hidden')
    }
  }, [paused])
}
