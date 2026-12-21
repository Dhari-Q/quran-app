/* أدوات مشتركة لكتابة التفاسير مقسّمة لكل سورة تحت public/data/tafsir/<slug>/<n>.json */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
export const DATA = join(ROOT, 'public', 'data')
export const TAFSIR_DIR = join(DATA, 'tafsir')

/** نص بديل للآيات التي لم يُفرَد لها تفسير مستقل في الكتاب */
export const MISSING_TEXT = 'لم يُفرَّد لهذه الآية تفسير مستقل في هذا الكتاب؛ ورد ضمن ما قبلها.'

/** تحويل HTML تفسير quran.com إلى نص عادي بفقرات */
export function stripHtml(html) {
  return html
    .replace(/<p><span class="arabic qpc-hafs">[^<]*<\/span><\/p>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/**
 * كتابة تفسير كامل (مفتاح = رقم السورة) إلى ملفات لكل سورة.
 * counts: عدد آيات كل سورة (من quran.json) — يُعاد ترتيب المصفوفة وتكميل الناقص.
 */
export async function writeTafsir(slug, bySurah, counts) {
  const dir = join(TAFSIR_DIR, slug)
  await mkdir(dir, { recursive: true })
  let bytes = 0
  let missing = 0
  for (let i = 0; i < counts.length; i++) {
    const n = i + 1
    const want = counts[i]
    const arr = bySurah[String(n)] ?? bySurah[n] ?? []
    const fixed = []
    for (let j = 0; j < want; j++) {
      const v = typeof arr[j] === 'string' ? arr[j].trim() : ''
      if (v) fixed.push(v)
      else {
        fixed.push(MISSING_TEXT)
        missing++
      }
    }
    const json = JSON.stringify(fixed)
    bytes += json.length
    await writeFile(join(dir, `${n}.json`), json, 'utf8')
  }
  return { bytes, missing }
}
