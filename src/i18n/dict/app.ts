/** نصوص التطبيق العام — الشريط العلوي والتذييل */
export const AR_app = {
  'app.brand': 'المصحف الشريف',
  'app.brandSub': 'تفاسير أهل السنة والجماعة',
  'app.search': '🔍 بحث',
  'app.searchTitle': 'البحث في نص القرآن',
  'app.menu': '☰ القائمة',
  'app.mushaf': '📖 المصحف',
  'app.mushafTitle': 'المصحف صفحة بصفحة',
  'app.index': 'الفهرس',
  'app.langSwitch': 'English',
  'app.langSwitchTitle': 'التبديل إلى الإنجليزية',
  'app.footerText': 'النص القرآني برواية حفص عن عاصم · التفاسير: {tafsirs}',
  'app.footerOss': 'مفتوح المصدر ومرحّب بمطوّري المسلمين للمساهمة فيه ·',
  'app.docTitle': 'المصحف الشريف',
  'app.loading': 'جارٍ التحميل…',
} as const

export const EN_app: Record<keyof typeof AR_app, string> = {
  'app.brand': 'The Noble Quran',
  'app.brandSub': "Tafsirs of Ahl al-Sunnah wal-Jama'ah",
  'app.search': '🔍 Search',
  'app.searchTitle': 'Search the Quran text',
  'app.menu': '☰ Menu',
  'app.mushaf': '📖 Mushaf',
  'app.mushafTitle': 'Page-by-page mushaf',
  'app.index': 'Index',
  'app.langSwitch': 'العربية',
  'app.langSwitchTitle': 'Switch to Arabic',
  'app.footerText': "Quran text: Hafs 'an Asim · Tafsirs: {tafsirs}",
  'app.footerOss': 'Open source — Muslim developers are welcome to contribute ·',
  'app.docTitle': 'The Noble Quran',
  'app.loading': 'Loading…',
}
