import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { applyTheme, currentTheme } from './lib/theme'

// تطبيق المظهر المحفوظ (ليلي فاخر / ورقي مريح) قبل أول رسم
applyTheme(currentTheme())

// ترحيل روابط النسخة القديمة (#/surah/2) إلى المسارات الحقيقية (/surah/2)
if (window.location.hash.startsWith('#/')) {
  const path = window.location.hash.slice(1)
  const base = import.meta.env.BASE_URL.replace(/\/$/, '')
  window.history.replaceState(null, '', base + path)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// تسجيل خدمة العمل للعمل بدون إنترنت (PWA) — في الإنتاج فقط
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {
      /* تجاهل — التطبيق يعمل بدون PWA */
    })
  })
}
