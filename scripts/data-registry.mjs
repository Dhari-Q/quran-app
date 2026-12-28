/**
 * سجل موحّد لبيانات المصحف المنشورة في public/data:
 * تستورده سكربتات الجلب والتدقيق والاختبارات، وهو وحدة نقية بلا أي أثر جانبي
 * ولا اتصال بالشبكة. يجب أن يطابق سجلات التطبيق في src/lib/{tafsirs,translations,reciters}.ts
 */

/** ترجمات معاني القرآن — تطابق src/lib/translations.ts */
export const TRANSLATIONS = [
  { slug: 'en-sahih', edition: 'en.sahih' },
  { slug: 'ur-jalandhry', edition: 'ur.jalandhry' },
  { slug: 'bn-muhiuddin', edition: 'bn.bengali' },
  { slug: 'id-indonesian', edition: 'id.indonesian' },
  { slug: 'fr-hamidullah', edition: 'fr.hamidullah' },
  { slug: 'es-cortes', edition: 'es.cortes' },
  { slug: 'tr-diyanet', edition: 'tr.diyanet' },
  { slug: 'ru-kuliev', edition: 'ru.kuliev' },
  { slug: 'ms-basmeih', edition: 'ms.basmeih' },
]

/** ترجمات التفاسير الكاملة — تطابق src/lib/tafsirs.ts */
export const TRANSLATED_TAFSIRS = [
  { slug: 'mukhtasar-en', edition: 'en-tafsir-al-mukhtasar' },
  { slug: 'mukhtasar-fr', edition: 'french-mokhtasar' },
  { slug: 'mukhtasar-es', edition: 'spanish-mokhtasar' },
  { slug: 'mukhtasar-id', edition: 'indonesian-mokhtasar' },
  { slug: 'mukhtasar-bn', edition: 'bengali-mokhtasar' },
  { slug: 'mukhtasar-tr', edition: 'turkish-mokhtasar' },
  { slug: 'mukhtasar-ru', edition: 'russian-mokhtasar' },
  { slug: 'saadi-ur', edition: 'ur-tafsir-as-saadi-urdu' },
  { slug: 'saadi-id', edition: 'id-tafsir-as-saadi' },
  { slug: 'saadi-tr', edition: 'turkish-tafsir-as-saadi-turkish' },
  { slug: 'saadi-ru', edition: 'ru-tafseer-al-saddi' },
]

/** التفاسير العربية ذات الملف الواحد public/data/tafsir-<slug>.json */
export const ARABIC_SINGLE_TAFSIRS = ['ibnkathir', 'saadi', 'muyassar', 'baghawi']

/** ترتيب التفاسير الكامل كما في src/lib/tafsirs.ts */
export const TAFSIR_SLUGS = [
  'ibnkathir',
  'saadi',
  'muyassar',
  'qurtubi',
  'baghawi',
  ...TRANSLATED_TAFSIRS.map((t) => t.slug),
]

/** التفاسير المقسّمة إلى ملف لكل سورة public/data/tafsir/<slug>/<n>.json */
export const SPLIT_TAFSIRS = ['qurtubi', ...TRANSLATED_TAFSIRS.map((t) => t.slug)]

/** علامة «مثل السابق» للنصوص المتكررة داخل السورة (تُفكّ عند التحميل) */
export const REPEAT_MARK = '↩'

/**
 * خلايا ناقصة في مرآة spa5k/QUL (٦ آيات محذوفة من المرآة رغم ورودها في الأصل):
 * تُستكمل عند الجلب كي لا تعود فارغة عند إعادة توليد الملفات.
 * - mukhtasar-en: من واجهة المختصر الرسمية (mokhtasr.com — كتاب english_mokhtasar)
 * - saadi-id: من نسخة meibassam/Quran-Data-JSON المطابقة لبقية السورة
 */
export const MISSING_CELL_REPAIRS = {
  'mukhtasar-en': {
    2: {
      3: "They are those who have faith in that which cannot be perceived through the senses and is hidden from us. However, Allah and His Messengers informed us about these matters, such as the Last Day. They perform the prayer in the manner that Allah legislated: its prerequisites, its pillars, its obligatory, and its highly recommended components. And they spend from that which Allah provided them as obligatory alms (Zakat) or voluntary charity (Ṣadaqah), hoping for Allah's reward. They are the ones who believe in the revelation that Allah sent down upon you, O Muhammad, just as he sent it upon the rest of the prophets (may peace be upon them) before you without prejudice. And they are those who firmly believe in the Hereafter and what it contains from reward and punishment.",
    },
    4: {
      98: 'Exempted from this warning are the weak men, women, and children with an excuse. They had no power to defend themselves from oppression and subjugation. They could not discover a path to free themselves from their subjugation. Perhaps Allah will pardon such people through His mercy and benevolence. Allah is Ever-Pardoning of His slaves and Oft-Forgiving of whoever repents among them.',
    },
    14: {
      49: 'On the day that the Earth will become a different Earth and the heavens will transform, you will see, O Messenger, the disbelievers and polytheists bound to each other in fetters. Their arms and legs will be chained to their necks. Their garments will be made from pitch (a highly flammable substance), and the fire will cover their grim faces.',
    },
    37: {
      165: "And we, the angels, stand in rows in Allah's worship and obedience and declare Him free from the attributes and descriptions which do not befit Him.",
    },
    42: {
      49: 'To Allah belongs the dominion of the heavens and the Earth. He creates whatever He wills and bestows whomever He wills with daughters and whomever He wills with sons, or grants whomever He wills with both sons and daughters and makes whoever He wills barren and childless. He knows what occurs and what will occur in the future. This is on account of the completeness of His knowledge and perfection of His wisdom. Nothing is hidden from Him; nothing is outside His ability.',
    },
  },
  'saadi-id': {
    72: {
      11: '”Dan di antara kami ada orang-orang yang shalih dan di antara kami ada (pula) yang tidak demikian halnya,” yaitu jin-jin fasik, keji dan kafir. “kami menempuh jalan yang berbeda-beda dan keinginan yang beraneka ragam. Masing-masing bangga atas kelompoknya sendiri.',
    },
  },
}

/** القرّاء وتوقيتاتهم — تطابق src/lib/reciters.ts */
export const RECITERS = [
  { slug: 'alafasy', id: 7, folder: 'mishari_al_afasy' },
  { slug: 'abdulbasit', id: 2, folder: 'abdul_baset' },
  { slug: 'husary', id: 6, folder: 'khalil_al_husary' },
  { slug: 'minshawi', id: 9, folder: 'siddiq_minshawi' },
  { slug: 'sudais', id: 3, folder: 'abdurrahmaan_as_sudais' },
  { slug: 'shaatree', id: 4, folder: 'abu_bakr_shatri' },
  { slug: 'maher', id: 159, folder: 'quran/maher_almu3aiqly/year1440' },
  { slug: 'yasser', id: 174, folder: 'qdc/yasser_ad-dussary/mp3' },
  { slug: 'shuraim', id: 10, folder: 'qdc/saud_ash-shuraym/murattal' },
  { slug: 'ghamdi', id: 13, folder: 'quran/sa3d_al-ghaamidi/complete' },
]

/** الآيات الأربع التي تعيد فيها واجهة QDC مصفوفة كلمات فارغة (خلل معروف في المصدر) */
export const EMPTY_WORD_ALLOWLIST = ['shaatree:26:110', 'shaatree:37:66', 'shaatree:37:100', 'shuraim:12:76']

/** الأحجام المتوقعة للبيانات الأساسية */
export const QURAN_EXPECTED = { surahs: 114, ayahs: 6236, pages: 604, juz: 30 }
