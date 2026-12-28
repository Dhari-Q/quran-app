/* خدمة العمل — عمل التطبيق بدون إنترنت (PWA) */
const VERSION = 'mushaf-v10'
const CORE_CACHE = `${VERSION}-core`
const DATA_CACHE = `${VERSION}-data`
const FONTS_CACHE = `${VERSION}-fonts`
/** تنزيلات التلاوة الصوتية — اسم ثابت يبقى عبر تحديثات النسخ فلا تُحذف */
const AUDIO_CACHE = 'quran-audio-v1'

// الملفات الأساسية المخبأة عند التثبيت (بلا تخزين مؤقت — نسخة محدَّثة دائماً)
const CORE_ASSETS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png']
// بيانات القرآن الأساسية للقراءة دون اتصال
const CORE_DATA = ['./data/quran.json', './data/surahs.json', './data/pages.json']

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CORE_CACHE)
      const dataCache = await caches.open(DATA_CACHE)
      const fonts = await caches.open(FONTS_CACHE)
      const scope = new URL(self.registration.scope)

      const putUrl = async (target, href) => {
        try {
          const r = await fetch(href, { cache: 'no-cache' })
          if (r.ok) {
            const copy = r.clone()
            await target.put(href, r)
            return copy
          }
        } catch {
          /* تجاهل */
        }
        return null
      }

      const coreJobs = CORE_ASSETS.map(async (u) => {
        try {
          const res = await fetch(u, { cache: 'no-cache' })
          if (res.ok) await cache.put(u, res)
        } catch {
          /* تجاهل */
        }
      })
      const dataJobs = CORE_DATA.map((u) => putUrl(dataCache, new URL(u, scope).href))

      // تخزين ملفات الحزمة (JS/CSS) والخطوط مسبقاً لاكتشافها من index.html
      // (ملفات البناء تحمل بصمات متغيرة الأسماء فلا يمكن كتابتها يدوياً هنا)
      const assetJob = (async () => {
        try {
          const res = await fetch('./index.html', { cache: 'no-cache' })
          if (!res.ok) return
          const html = await res.clone().text()
          await cache.put('./index.html', res)
          const urls = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
          const cachedAssets = new Set()
          await Promise.all(
            urls.map(async (raw) => {
              let u
              try {
                u = new URL(raw, scope)
              } catch {
                return
              }
              if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return
              const isFont = u.pathname.includes('/fonts/')
              const isCss = u.pathname.includes('/assets/') && u.pathname.endsWith('.css')
              const isAsset = u.pathname.includes('/assets/')
              if (!isFont && !isAsset) return
              if (isAsset) cachedAssets.add(u.href)
              const r = await putUrl(isFont ? fonts : cache, u.href)
              if (r && isCss) {
                // الخطوط المعلنة داخل CSS (بقية أوزان الخطوط غير المُحمَّلة مسبقاً في HTML)
                try {
                  const css = await r.clone().text()
                  const found = [...css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)/g)].map((m) => m[1])
                  await Promise.all(
                    found.map(async (fontRaw) => {
                      let fu
                      try {
                        fu = new URL(fontRaw, u.href)
                      } catch {
                        return
                      }
                      if (fu.origin !== scope.origin || !fu.pathname.startsWith(scope.pathname)) return
                      if (!/\.(woff2?|ttf|otf)(\?|$)/i.test(fu.pathname)) return
                      await putUrl(fonts, fu.href)
                    }),
                  )
                } catch {
                  /* تجاهل */
                }
              }
            }),
          )

          // كل حزم الصفحات المقسَّمة (المحمَّلة عند الطلب) من قائمة البناء — لتعمل دون اتصال من أول زيارة
          try {
            const manifestRes = await fetch('./assets-manifest.json', { cache: 'no-cache' })
            if (manifestRes.ok) {
              const list = await manifestRes.json()
              if (Array.isArray(list)) {
                await Promise.all(
                  list.map(async (raw) => {
                    if (typeof raw !== 'string') return
                    try {
                      const u = new URL(raw, scope)
                      if (u.origin !== scope.origin || !u.pathname.startsWith(scope.pathname)) return
                      if (cachedAssets.has(u.href)) return
                      await putUrl(cache, u.href)
                    } catch {
                      /* تجاهل */
                    }
                  }),
                )
              }
            }
          } catch {
            /* تجاهل */
          }
        } catch {
          /* تجاهل */
        }
      })()

      await Promise.all([...coreJobs, ...dataJobs, assetJob])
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
            return (await caches.match('./index.html', { ignoreVary: true })) || fresh
          } catch {
            const cached = await caches.match(request, { ignoreVary: true })
            return cached || (await caches.match('./index.html', { ignoreVary: true })) || Response.error()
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
        const cached = await caches.match(request, { ignoreVary: true })
        if (cached) return cached
        return Response.error()
      }
    })(),
  )
})

/** الصوت: المخزن أولاً، وإن غاب فالشبكة مع حفظ نسخة عند توفّرها */
async function audioFirst(request) {
  const cached = await caches.match(request, { ignoreVary: true })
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
  const cached = await cache.match(request, { ignoreVary: true })
  const network = fetch(request)
    .then((res) => {
      if (res && res.status === 200) cache.put(request, res.clone()).catch(() => {})
      return res
    })
    .catch(() => null)
  return cached || (await network) || Response.error()
}
