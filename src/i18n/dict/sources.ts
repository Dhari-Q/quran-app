/** نصوص صفحة حقوق المصادر */
export const AR_sources = {
  'sources.title': '⚖️ حقوق المصادر',
  'sources.sub': 'من أين تأتي نصوص القرآن والتفاسير والترجمات والتلاوات — وحقوق كل جهة وأصحابها.',
  'sources.privacyTitle': 'خصوصيتك محفوظة',
  'sources.privacyText':
    'يعمل التطبيق بالكامل في متصفحك: لا حسابات، ولا خوادم، ولا تتبّع، ولا إعلانات. ملاحظاتك ووردك وإعداداتك تبقى على جهازك، وموقعك يُستخدم لحساب أوقات الصلاة والقبلة محلياً فقط.',
  'sources.quranTitle': 'النص القرآني',
  'sources.quranText':
    'المصحف العثماني برواية حفص عن عاصم (١١٤ سورة — ٦٢٣٦ آية). المصدر: مشروع تنزيل (Tanzil.net) عبر واجهة alquran.cloud.',
  'sources.tafsirTitle': 'التفاسير',
  'sources.tafsirText':
    'تفاسير أهل السنة والجماعة، ونصوصها لأصحابها. التفاسير الكبرى (القرطبي) وترجمات التفاسير مخزّنة سورةً سورة وتُحمَّل عند فتحها فقط. ترجمات التفاسير الكاملة المنشورة هنا هي «التفسير المختصر» بسبع لغات و«تيسير الكريم الرحمن» للسعدي بترجماته الكاملة (الأردية والإندونيسية والتركية والروسية)، بشروط QuranEnc التي تتيح النشر والتضمين مع حفظ النص ونسبته للمصدر؛ إذ لا توجد ترجمات كاملة منشورة بشروط مفتوحة للتفاسير التراثية نفسها، ولم نستخدم ترجمة آلية ولا ناقصة.',
  'sources.tafsirNoteQurtubi': 'تراثي — ملك عام',
  'sources.tafsirNoteIbnkathir': 'تراثي — ملك عام',
  'sources.tafsirNoteSaadi': 'تراثي معاصر — متاح للعموم',
  'sources.tafsirNoteMuyassar': 'إصدار مجمع الملك فهد',
  'sources.tafsirNoteBaghawi': 'تراثي — ملك عام',
  'sources.tafsirNoteMukhtasar': 'المختصر — شروط QuranEnc',
  'sources.tafsirNoteSaadiTranslated': 'السعدي مترجم — شروط QuranEnc',
  'sources.srcQuranCom': 'quran.com',
  'sources.srcAlquranCloud': 'alquran.cloud',
  'sources.srcQuranEnc': 'QuranEnc',
  'sources.transTitle': 'ترجمات معاني القرآن',
  'sources.transText':
    'ترجمة واحدة موثوقة لكل لغة، تُحمَّل عند اختيارها فقط. الترجمة بيان للمعنى وليست بديلاً عن النص العربي.',
  'sources.transEdition': 'الطبعة',
  'sources.reciteTitle': 'التلاوات الصوتية',
  'sources.reciteText':
    'تلاوات كاملة وصوت كل آية من quranicaudio.com و cdn.islamic.network، مع توقيتات الكلمات لتمييز الكلمة أثناء التلاوة.',
  'sources.recitersLabel': 'القرّاء:',
  'sources.prayerTitle': 'مواقيت الصلاة والقبلة',
  'sources.prayerText':
    'تُحسب أوقات الصلاة واتجاه القبلة محلياً على جهازك باستخدام مكتبة adhan (رخصة MIT) — لا يُرسَل موقعك إلى أي خادم.',
  'sources.adhkarTitle': 'الأذكار',
  'sources.adhkarText': 'مختارات من حصن المسلم للشيخ سعيد بن علي بن وهف القحطاني (دار الوطن للنشر)، مع تخريج مختصر.',
  'sources.fontsTitle': 'الخطوط',
  'sources.fontsText':
    'خطوط Amiri Quran و Amiri (للمصحف) و IBM Plex Sans Arabic (للواجهة) عبر Fontsource — جميعها برخصة SIL Open Font License.',
  'sources.ossTitle': 'البرمجيات مفتوحة المصدر',
  'sources.ossText':
    'بُني التطبيق بـ React و Vite و TypeScript و React Router، واختباراته بـ Vitest و Playwright، وكوده منشور برخصة MIT على GitHub — نرحّب بمساهمة المطوّرين المسلمين.',
  'sources.licenseTitle': 'الترخيص',
  'sources.licenseText':
    'كود التطبيق: رخصة MIT. النصوص القرآنية والتفاسير والترجمات والتلاوات: حقوقها لأصحابها ومصادرها المذكورة أعلاه؛ وذكر أسمائهم للعزو فقط، ولا يُسقط حقاً ولا يمنح ترخيصاً. صُنع لوجه الله — صدقة جارية، بلا إعلانات ولا تبرعات.',
  'sources.rightsTitle': 'أصحاب الحقوق والمصادر',
  'sources.rightsText':
    'أسماء أصحاب الحقوق والجهات أصحاب المصادر المستخدمة في التطبيق، للعزو والتقدير. ذكر الأسماء هنا لا يُسقط عنهم حقوقهم ولا يمنح المستخدم ترخيصاً باستخدام محتواهم.',
  'sources.github': 'المستودع على GitHub',
} as const

export const EN_sources: Record<keyof typeof AR_sources, string> = {
  'sources.title': '⚖️ Sources & rights',
  'sources.sub': 'Where the Quran text, tafsirs, translations and recitations come from — and each party’s rights.',
  'sources.privacyTitle': 'Your privacy is preserved',
  'sources.privacyText':
    'The app runs entirely in your browser: no accounts, no servers, no tracking, no ads. Your notes, wird and settings stay on your device, and your location is used only locally to compute prayer times and qibla.',
  'sources.quranTitle': 'Quran text',
  'sources.quranText':
    'The Uthmani mushaf in the narration of Hafs ‘an Asim (114 surahs — 6,236 ayahs). Source: Tanzil.net project via the alquran.cloud API.',
  'sources.tafsirTitle': 'Tafsirs',
  'sources.tafsirText':
    'Tafsirs of Ahl al-Sunnah wal-Jama‘ah; their texts belong to their authors. The major tafsir (Qurtubi) and the translated tafsirs are stored per surah and loaded only when opened. The complete tafsir translations published here are Al-Mukhtasar in seven languages and As-Saadi in its complete translations (Urdu, Indonesian, Turkish, Russian), under the QuranEnc terms that allow publishing and embedding with the original text preserved and the source cited; complete openly licensed translations of the classical tafsirs themselves do not exist, so no machine or partial translations were used.',
  'sources.tafsirNoteQurtubi': 'Classical — public domain',
  'sources.tafsirNoteIbnkathir': 'Classical — public domain',
  'sources.tafsirNoteSaadi': 'Classical-modern — publicly available',
  'sources.tafsirNoteMuyassar': 'King Fahd Complex edition',
  'sources.tafsirNoteBaghawi': 'Classical — public domain',
  'sources.tafsirNoteMukhtasar': 'Al-Mukhtasar — QuranEnc terms',
  'sources.tafsirNoteSaadiTranslated': 'As-Saadi (translated) — QuranEnc terms',
  'sources.srcQuranCom': 'quran.com',
  'sources.srcAlquranCloud': 'alquran.cloud',
  'sources.srcQuranEnc': 'QuranEnc',
  'sources.transTitle': 'Translations of the meanings',
  'sources.transText':
    'One trusted translation per language, loaded only when chosen. A translation explains the meaning and is not a substitute for the Arabic text.',
  'sources.transEdition': 'Edition',
  'sources.reciteTitle': 'Audio recitations',
  'sources.reciteText':
    'Full-surah recitations and per-ayah audio from quranicaudio.com and cdn.islamic.network, with word timings to highlight the word being recited.',
  'sources.recitersLabel': 'Reciters:',
  'sources.prayerTitle': 'Prayer times & Qibla',
  'sources.prayerText':
    'Prayer times and the qibla direction are computed locally on your device using the adhan library (MIT license) — your location is never sent to any server.',
  'sources.adhkarTitle': 'Adhkar',
  'sources.adhkarText':
    'Selections from Hisn al-Muslim by Sheikh Sa‘id ibn Ali ibn Wahf al-Qahtani (Dar al-Watan Publishing), with brief references.',
  'sources.fontsTitle': 'Fonts',
  'sources.fontsText':
    'Amiri Quran and Amiri (for the mushaf) and IBM Plex Sans Arabic (for the UI) via Fontsource — all under the SIL Open Font License.',
  'sources.ossTitle': 'Open-source software',
  'sources.ossText':
    'Built with React, Vite, TypeScript and React Router; tested with Vitest and Playwright; the code is published under the MIT license on GitHub — Muslim developers are welcome to contribute.',
  'sources.licenseTitle': 'License',
  'sources.licenseText':
    'App code: MIT license. Quran text, tafsirs, translations and recitations: rights belong to their owners and sources listed above; naming them is attribution only and neither waives their rights nor grants a licence. Made for the sake of Allah — ongoing charity, with no ads and no donations.',
  'sources.rightsTitle': 'Rights holders & sources',
  'sources.rightsText':
    'Names of the rights holders and source organisations used in the app, for attribution and credit. Listing names here neither waives their rights nor grants users a licence to reuse their content.',
  'sources.github': 'Repository on GitHub',
}
