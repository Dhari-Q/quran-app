/** قائمة ترجمات التفاسير في سكربت التنزيل (للمطابقة مع src/lib/tafsirs.ts) */
export const TRANSLATED_TAFSIRS: Array<{ slug: string; edition: string }>
/** علامة تكرار النص السابق داخل ملفات السورة */
export const REPEAT_MARK: string
/** خلايا ناقصة معروفة تُستكمل عند الجلب: slug ← سورة ← رقم الآية ← النص */
export const MISSING_CELL_REPAIRS: Record<string, Record<number, Record<number, string>>>
