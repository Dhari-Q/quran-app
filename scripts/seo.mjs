/**
 * توليد صفحات ثابتة لمحركات البحث بعد البناء:
 *  - dist/surah/<n>/index.html لكل سورة (عنوان ووصف وOG وcanonical خاص بها)
 *  - dist/404.html = هيكل التطبيق (GitHub Pages يقدّمه للمسارات غير المعروفة مثل /page/12)
 *  - dist/sitemap.xml + dist/robots.txt
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const SITE = 'https://dhariq.github.io/quran-app'

const surahs = JSON.parse(await readFile(join(ROOT, 'public', 'data', 'surahs.json'), 'utf8'))
const base = await readFile(join(DIST, 'index.html'), 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const arDigits = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])

/** استبدال محتوى وسم واحد مع الحفاظ على بقية الصفحة */
function setTag(html, re, replacement) {
  return re.test(html) ? html.replace(re, replacement) : html
}

for (const s of surahs) {
  const kind = s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'
  const title = `${s.name} — ${s.englishName} | المصحف الشريف`
  const desc =
    `اقرأ ${s.name} كاملة (${arDigits(s.numberOfAyahs)} آية، ${kind}) برواية حفص عن عاصم، ` +
    'مع التفسير والتلاوة الصوتية وتمييز الكلمات أثناء القراءة — لوجه الله.'
  const url = `${SITE}/surah/${s.number}/`

  let html = base
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
  html = setTag(
    html,
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${esc(desc)}" />`,
  )
  html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
  html = setTag(
    html,
    /<meta property="og:title" content="[^"]*" \/>/,
    `<meta property="og:title" content="${esc(title)}" />`,
  )
  html = setTag(
    html,
    /<meta property="og:description" content="[^"]*" \/>/,
    `<meta property="og:description" content="${esc(desc)}" />`,
  )
  html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
  html = setTag(
    html,
    /<meta name="twitter:title" content="[^"]*" \/>/,
    `<meta name="twitter:title" content="${esc(title)}" />`,
  )
  html = setTag(
    html,
    /<meta name="twitter:description" content="[^"]*" \/>/,
    `<meta name="twitter:description" content="${esc(desc)}" />`,
  )

  await mkdir(join(DIST, 'surah', String(s.number)), { recursive: true })
  await writeFile(join(DIST, 'surah', String(s.number), 'index.html'), html, 'utf8')
}

// صفحات ثابتة لمحركات البحث
const staticPages = [
  {
    path: 'sources',
    title: 'حقوق المصادر | المصحف الشريف',
    desc: 'مصادر النص القرآني والتفاسير وترجمات المعاني والتلاوات ومواقيت الصلاة في تطبيق المصحف الشريف، مع حقوق أصحابها ومصادرها والتراخيص والخصوصية.',
  },
  {
    path: 'juz',
    title: 'فهرس الأجزاء | المصحف الشريف',
    desc: 'فهرس الأجزاء الثلاثين للمصحف الشريف (٦٠٤ صفحات) — كل جزء مع بدايته ونهايته ورقم صفحته وتقدّم قراءته.',
  },
  {
    path: 'bookmarks',
    title: 'العلامات المرجعية | المصحف الشريف',
    desc: 'احفظ الآيات التي تريد العودة إليها في المصحف الشريف — بحث وتصفية وحذف، محفوظة على جهازك فقط.',
  },
]
for (const pg of staticPages) {
  const url = `${SITE}/${pg.path}/`
  let html = base
  html = setTag(html, /<title>[\s\S]*?<\/title>/, `<title>${esc(pg.title)}</title>`)
  html = setTag(
    html,
    /<meta name="description" content="[^"]*" \/>/,
    `<meta name="description" content="${esc(pg.desc)}" />`,
  )
  html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
  html = setTag(
    html,
    /<meta property="og:title" content="[^"]*" \/>/,
    `<meta property="og:title" content="${esc(pg.title)}" />`,
  )
  html = setTag(
    html,
    /<meta property="og:description" content="[^"]*" \/>/,
    `<meta property="og:description" content="${esc(pg.desc)}" />`,
  )
  html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
  html = setTag(
    html,
    /<meta name="twitter:title" content="[^"]*" \/>/,
    `<meta name="twitter:title" content="${esc(pg.title)}" />`,
  )
  html = setTag(
    html,
    /<meta name="twitter:description" content="[^"]*" \/>/,
    `<meta name="twitter:description" content="${esc(pg.desc)}" />`,
  )
  await mkdir(join(DIST, pg.path), { recursive: true })
  await writeFile(join(DIST, pg.path, 'index.html'), html, 'utf8')
}

// مسار احتياطي لأي مسار غير مُولَّد (مثل /page/12)
await writeFile(join(DIST, '404.html'), base, 'utf8')

const urls = [
  `${SITE}/`,
  ...staticPages.map((p) => `${SITE}/${p.path}/`),
  ...surahs.map((s) => `${SITE}/surah/${s.number}/`),
]
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n') +
  '\n</urlset>\n'
await writeFile(join(DIST, 'sitemap.xml'), sitemap, 'utf8')
await writeFile(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`, 'utf8')

console.log(
  `SEO: ${surahs.length} surah pages + ${staticPages.length} static pages + 404.html + sitemap.xml + robots.txt`,
)
