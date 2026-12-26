/** نصوص صفحة العلامات المرجعية */
export const AR_bookmarks = {
  'bookmarks.docTitle': 'العلامات المرجعية — المصحف الشريف',
  'bookmarks.title': 'العلامات المرجعية',
  'bookmarks.sub': 'الآيات التي حفظتها للرجوع السريع — محفوظة على جهازك فقط.',
  'bookmarks.empty': 'لا توجد علامات مرجعية بعد — اختر آية في السورة ثم اضغط «☆ علامة» من قائمة ☰.',
  'bookmarks.noMatch': 'لا توجد علامات مطابقة لبحثك',
  'bookmarks.count': '{n} علامة مرجعية',
  'bookmarks.filteredCount': 'عرض {shown} من {total}',
  'bookmarks.searchPlaceholder': 'ابحث في العلامات المرجعية…',
  'bookmarks.searchAria': 'البحث في العلامات المرجعية',
  'bookmarks.ayahLabel': '{surah} — الآية {n}',
  'bookmarks.openAyah': 'فتح الآية',
  'bookmarks.remove': 'حذف',
  'bookmarks.removeTitle': 'حذف العلامة المرجعية',
  'bookmarks.removed': 'حُذفت العلامة المرجعية',
} as const

export const EN_bookmarks: Record<keyof typeof AR_bookmarks, string> = {
  'bookmarks.docTitle': 'Bookmarks — The Noble Quran',
  'bookmarks.title': 'Bookmarks',
  'bookmarks.sub': 'Ayahs you saved for quick return — stored only on your device.',
  'bookmarks.empty': 'No bookmarks yet — pick an ayah in a surah, then tap "☆ Bookmark" in the ☰ menu.',
  'bookmarks.noMatch': 'No bookmarks match your search',
  'bookmarks.count': '{n} bookmarks',
  'bookmarks.filteredCount': 'Showing {shown} of {total}',
  'bookmarks.searchPlaceholder': 'Search your bookmarks…',
  'bookmarks.searchAria': 'Search bookmarks',
  'bookmarks.ayahLabel': '{surah} — Ayah {n}',
  'bookmarks.openAyah': 'Open ayah',
  'bookmarks.remove': 'Remove',
  'bookmarks.removeTitle': 'Remove bookmark',
  'bookmarks.removed': 'Bookmark removed',
}
