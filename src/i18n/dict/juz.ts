/** نصوص صفحة فهرس الأجزاء */
export const AR_juz = {
  'juz.docTitle': 'فهرس الأجزاء — المصحف الشريف',
  'juz.title': 'فهرس الأجزاء',
  'juz.sub': 'الأجزاء الثلاثون للمصحف — اضغط أي جزء لفتح أول صفحة فيه.',
  'juz.n': 'الجزء {n}',
  'juz.range': 'من {from} إلى {to}',
  'juz.startPage': 'ابدأ من صفحة {n}',
  'juz.readProgress': 'قرأت {read} من {total} صفحة',
  'juz.loadError': 'تعذّر تحميل فهرس الأجزاء: {error}',
  'juz.loading': 'جارٍ تحميل فهرس الأجزاء…',
} as const

export const EN_juz: Record<keyof typeof AR_juz, string> = {
  'juz.docTitle': 'Juz Index — The Noble Quran',
  'juz.title': 'Juz Index',
  'juz.sub': 'The 30 juz of the mushaf — tap any juz to open its first page.',
  'juz.n': 'Juz {n}',
  'juz.range': 'From {from} to {to}',
  'juz.startPage': 'Start at page {n}',
  'juz.readProgress': 'Read {read} of {total} pages',
  'juz.loadError': 'Could not load the juz index: {error}',
  'juz.loading': 'Loading the juz index…',
}
