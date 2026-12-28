/** نصوص صفحة الأذكار (نصوص الأذكار نفسها عربية دائماً) */
export const AR_adhkar = {
  'adhkar.docTitle': 'الأذكار — المصحف الشريف',
  'adhkar.title': 'الأذكار',
  'adhkar.sub':
    'أذكار الصباح والمساء والنوم والاستيقاظ وبعد الصلاة وأذكار الحياة اليومية من حصن المسلم وأدلته — تُصفَّر يومياً.',
  'adhkar.morning': 'أذكار الصباح',
  'adhkar.evening': 'أذكار المساء',
  'adhkar.wake': 'أذكار الاستيقاظ',
  'adhkar.sleep': 'أذكار النوم',
  'adhkar.prayer': 'أذكار بعد الصلاة',
  'adhkar.other': 'أذكار أخرى',
  'adhkar.tap': 'اضغط على البطاقة للتسبيح',
  'adhkar.done': 'تمّ ✓',
  'adhkar.catDone': 'أكملت {name} ✓',
  'adhkar.reset': 'إعادة العدّ',
  'adhkar.resetDone': 'أُعيد ضبط عدّادات الأذكار',
  'adhkar.count': '{done} / {total}',
  'adhkar.times': '×{n}',
  'adhkar.source': 'المصدر: {s}',
  'adhkar.progress': 'أنجزت {done} من {total}',
} as const

export const EN_adhkar: Record<keyof typeof AR_adhkar, string> = {
  'adhkar.docTitle': 'Adhkar — The Noble Quran',
  'adhkar.title': 'Adhkar',
  'adhkar.sub':
    'Morning, evening, waking-up, sleep, after-prayer and everyday adhkar from Hisn al-Muslim with brief references — counters reset daily.',
  'adhkar.morning': 'Morning adhkar',
  'adhkar.evening': 'Evening adhkar',
  'adhkar.wake': 'Waking-up adhkar',
  'adhkar.sleep': 'Sleep adhkar',
  'adhkar.prayer': 'After-prayer adhkar',
  'adhkar.other': 'Other adhkar',
  'adhkar.tap': 'Tap the card to count',
  'adhkar.done': 'Done ✓',
  'adhkar.catDone': 'Completed {name} ✓',
  'adhkar.reset': 'Reset counters',
  'adhkar.resetDone': 'Adhkar counters reset',
  'adhkar.count': '{done} / {total}',
  'adhkar.times': '×{n}',
  'adhkar.source': 'Source: {s}',
  'adhkar.progress': '{done} of {total} done',
}
