/* خدمة العمل — عمل التطبيق بدون إنترنت (PWA) */
const VERSION = 'mushaf-v5'
const CORE_CACHE = `${VERSION}-core`
const DATA_CACHE = `${VERSION}-data`
const FONTS_CACHE = `${VERSION}-fonts`
/** تنزيلات التلاوة الصوتية — اسم ثابت يبقى عبر تحديثات النسخ فلا تُحذف */
const AUDIO_CACHE = 'quran-audio-v1'

// الملفات الأساسية المخبأة عند التثبيت (بلا تخزين مؤقت — نسخة محدَّثة دائماً)
const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE_CACHE)
      await Promise.all(
        CORE_ASSETS.map(async (u) => {
          try {
            const res = await fetch(u, { cache: 'no-cache' })
            if (res.ok) await cache.put(u, res)
          } catch {
            /* تجاهل */
          }
        }),
      )
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((k) => !k.startsWith(VERSION) && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k)),
      )
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)

  // بيانات القرآن والتفاسير والخطوط: نسخة مخبأة أولاً ثم التحديث في الخلفية
  if (url.origin === self.location.origin) {
    const isData = url.pathname.includes('/data/')
    const isFont = url.pathname.includes('/fonts/') || request.destination === 'font'
    const isAsset = request.destination === 'script' || request.destination === 'style' || url.pathname.includes('/assets/')

    if (isData || isFont || isAsset) {
      const cacheName = isData ? DATA_CACHE : isFont ? FONTS_CACHE : CORE_CACHE
      event.respondWith(staleWhileRevalidate(request, cacheName))
      return
    }

    // التنقل بين الصفحات: الشبكة أولاً مع الرجوع للمخزن
    // (بلا تخزين مؤقت للـHTML كي لا تُقدَّم صفحة قديمة تشير إلى حزمة مُحذوفة بعد النشر)
    if (request.mode === 'navigate') {
      event.respondWith(
        (async () => {
          try {
            const fresh = await fetch(request, { cache: 'no-cache' })
            if (fresh.ok) {
              const cache = await caches.open(CORE_CACHE)
              cache.put(request, fresh.clone()).catch(() => {})
              return fresh
            }
            // مسار غير مُولَّد (404 من GitHub Pages) → قدّم هيكل التطبيق كي يتولى الموجّه العرض
            return (await caches.match('./index.html')) || fresh
          } catch {
            const cached = await caches.match(request)
            return cached || (await caches.match('./index.html')) || Response.error()
          }
        })(),
      )
      return
    }
  }

  // التلاوة الصوتية: المخزن أولاً (الملفات المُنزَّلة تعمل فوراً ودون اتصال) ثم الشبكة
  if (request.destination === 'audio' || url.pathname.endsWith('.mp3')) {
    event.respondWith(audioFirst(request))
    return
  }

  // بقية الطلبات: الشبكة مع مخزن احتياطي
  event.respondWith(
    (async () => {
      try {
        return await fetch(request)
      } catch {
        const cached = await caches.match(request)
        if (cached) return cached
        return Response.error()
      }
    })(),
  )
})

/** الصوت: المخزن أولاً، وإن غاب فالشبكة مع حفظ نسخة عند توفّرها */
async function audioFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  try {
    const res = await fetch(request)
    // حفظ تلقائي ليعمّ الاستماع دون اتصال (الاستجابة الكاملة فقط، لا الأجزاء 206)
    if (res && res.status === 200 && !request.headers.get('range')) {
      const cache = await caches.open(AUDIO_CACHE)
      cache.put(request, res.clone()).catch(() => {})
    }
    return res
  } catch {
    return Response.error()
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName)
  const cached = await cache.match(request)
  const network = fetch(request)
    .then((res) => {
      if (res && res.status === 200) cache.put(request, res.clone()).catch(() => {})
      return res
    })
    .catch(() => null)
  return cached || (await network) || Response.error()
}
