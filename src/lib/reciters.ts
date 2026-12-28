/**
 * سجل القرّاء — أسماء عربية دائماً، مع مجلدات الصوت والتوقيتات.
 */
export interface Reciter {
  id: string
  name: string
  /** مجلد ملفات التوقيتات في /data/seg */
  slug: string
  /** مجلد الصوت في خادم quranicaudio */
  folder: string
}

export const RECITERS: Reciter[] = [
  {
    id: 'ar.alafasy',
    name: 'مشاري العفاسي',
    slug: 'alafasy',
    folder: 'mishari_al_afasy',
  },
  {
    id: 'ar.abdulbasitmurattal',
    name: 'عبد الباسط (مرتل)',
    slug: 'abdulbasit',
    folder: 'abdul_baset',
  },
  {
    id: 'ar.husary',
    name: 'محمود الحصري',
    slug: 'husary',
    folder: 'khalil_al_husary',
  },
  {
    id: 'ar.minshawi',
    name: 'محمد المنشاوي',
    slug: 'minshawi',
    folder: 'siddiq_minshawi',
  },
  {
    id: 'ar.abdurrahmaansudais',
    name: 'عبد الرحمن السديس',
    slug: 'sudais',
    folder: 'abdurrahmaan_as_sudais',
  },
  {
    id: 'ar.shaatree',
    name: 'أبو بكر الشاطري',
    slug: 'shaatree',
    folder: 'abu_bakr_shatri',
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'ماهر المعيقلي',
    slug: 'maher',
    folder: 'maher_almu3aiqly',
  },
  {
    id: 'ar.yasseraldossari',
    name: 'ياسر الدوسري',
    slug: 'yasser',
    folder: 'yasser_ad-dussary',
  },
  {
    id: 'ar.saoodshuraym',
    name: 'سعود الشريم',
    slug: 'shuraim',
    folder: 'saud_ash-shuraym',
  },
  {
    id: 'ar.saadalghamdi',
    name: 'سعد الغامدي',
    slug: 'ghamdi',
    folder: 'sa3d_al-ghaamidi',
  },
]
