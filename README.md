<div dir="rtl">

# المصحف الشريف — Quran App

### لوجه الله · صدقة جارية

مصحف كامل برواية حفص عن عاصم **يعمل دون اتصال** بعد أول زيارة، بواجهة عربية أصيلة **ليلية فاخرة** —
قراءة، وتفاسير أهل السنة والجماعة، وترجمات معاني القرآن، وتلاوة بالكلمات، وأذكار وأوقات صلاة وقبلة —
بلا حسابات ولا إعلانات ولا تتبّع، ومفتوح المصدر بالكامل **لوجه الله**.

</div>

### For the sake of Allah — Sadaqa Jariya

A complete offline-first Quran PWA (Hafs 'an Asim) with a refined night-mushaf design — reading,
Ahl al-Sunnah tafsirs, translations of the meanings, word-by-word recitation, adhkar, prayer times and
qibla. No accounts, no ads, no tracking, no backend — fully open source, built **for the sake of Allah**.

![CI](https://github.com/dhariq/quran-app/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/license-MIT-gold)
![PWA](https://img.shields.io/badge/PWA-offline%20ready-2f8f76)

## جرّبه الآن / Try it now

- **الرئيسي · Primary:** https://dhariq.github.io/quran-app/
- **المرآة · Mirror:** https://dhari-q.github.io/quran-app/

يعمل مباشرة في المتصفح على الجوال والحاسوب، وقابل للتثبيت كتطبيق (PWA).
**Live demo** — runs straight in the browser on phone & desktop; installable as an app.

### لقطات الشاشة / Screenshots

| الرئيسية · Home | ترجمات المعاني · Translations |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Translation of the meanings](docs/screenshots/translation.png) |
| **تفسير القرطبي · Qurtubi tafsir** | **تفسير المختصر بالإنجليزية · Translated tafsir (EN)** |
| ![Tafsir panel](docs/screenshots/tafsir.png) | ![Translated tafsir](docs/screenshots/tafsir-en.png) |
| **البحث في التفاسير · Tafsir search** | **المصحف صفحة بصفحة · Page mushaf** |
| ![Tafsir search](docs/screenshots/search-tafsir.png) | ![Mushaf page](docs/screenshots/mushaf.png) |
| **أوقات الصلاة والقبلة · Prayer & qibla** | **فهرس الأجزاء · Juz index** |
| ![Prayer times and qibla](docs/screenshots/prayer.png) | ![Juz index](docs/screenshots/juz.png) |
| **العلامات المرجعية · Bookmarks** | **حقوق المصادر · Sources & rights** |
| ![Bookmarks](docs/screenshots/bookmarks.png) | ![Sources and rights](docs/screenshots/sources.png) |

> اللقطات مولَّدة آلياً من نسخة الإنتاج: `npm run build && npm run screenshots` —
> Screenshots are generated automatically from the production build.

---

<div dir="rtl">

## ✨ المزايا

- **القرآن الكريم كاملاً** برواية حفص عن عاصم — ١١٤ سورة و٦٢٣٦ آية بخط عربي أنيق.
- **المصحف صفحة بصفحة** (٦٠٤ صفحات) مع تحديد الآية، و**فهرس الأجزاء الثلاثين** (`/juz`) مع بداية كل جزء
  ونهايته وتقدّم القراءة فيه.
- **١٦ تفسيراً من أهل السنة والجماعة** — لا غير:
  - **٥ تفاسير عربية**: ابن كثير، السعدي، الميسر، القرطبي، البغوي —
    مع بحث كامل داخل نصوصها، والقرطبي يُحمَّل سورةً سورة عند الطلب.
  - **١١ ترجمة تفسيرية كاملة** (١١٤ سورة لكل لغة): «المختصر في تفسير القرآن الكريم» بالإنجليزية
    والفرنسية والإسبانية والإندونيسية والبنغالية والتركية والروسية (٧)، و«تيسير الكريم الرحمن» للسعدي
    بالأردية والإندونيسية والتركية والروسية (٤). جميعها منشورة وفق شروط **QuranEnc** (حفظ النص الأصلي
    والإسناد إلى `quranenc.com`).
  - مقارنة تفسيرين جنباً إلى جنب، واتجاه صحيح RTL/LTR لكل لغة، واختيار التفسير من قائمة مصنّفة.
- **ترجمات معاني القرآن في ٩ لغات**: الإنجليزية (Saheeh International) · الأردية (Jalandhry) ·
  البنغالية (Muhiuddin Khan) · الإندونيسية (Kemenag RI) · الفرنسية (Hamidullah) · الإسبانية (Cortés) ·
  التركية (Diyanet) · الروسية (Kuliev) · الملايوية (Basmeih) — تحت كل آية أو أسفل صفحة المصحف، والنص
  العربي هو الأصل دائماً.
- **بحث شامل**: في نص القرآن، وفي **١٦ تفسيراً**، وفي كل ترجمة على حدة، ووضع **«جميع الترجمات»** الذي
  يجمع النتائج مع إسناد كل نتيجة إلى ترجمتها — وتجري الفهرسة والبحث في **Web Worker** خلفي فلا تتجمّد الواجهة.
- **٩ لغات لواجهة التطبيق**: العربية · الإنجليزية · الأردية · الإندونيسية · البنغالية · التركية ·
  الفرنسية · الإسبانية · الروسية — قواميس **كاملة** (٤٣٦ مفتاحاً لكل لغة) تُختار من قائمة منسدلة، مع اتجاه
  RTL/LTR تلقائي. يبقى نص القرآن وأسماء السور والتفاسير وأسماء القراء بالعربية دائماً في كل اللغات، وأي مفتاح
  غير مترجم يعود تلقائياً إلى الإنجليزية ثم العربية.
- **تلاوة بعشرة قراء** مع **تمييز الكلمات أثناء التلاوة** وانتقال تلقائي للآية التالية:
  مشاري العفاسي · عبد الباسط (مرتل) · محمود خليل الحصري · محمد صديق المنشاوي · عبد الرحمن السديس ·
  أبو بكر الشاطري · ماهر المعيقلي · ياسر الدوسري · سعود الشريم · سعد الغامدي.
- **تنزيل صوت السورة للعمل دون اتصال** (زر التنزيل) — استمع في أي مكان بلا إنترنت، وأدر التنزيلات من صفحة التخزين.
- **ترقيات المشغّل**: سرعات (٠٫٧٥×–٢×)، مؤقّت نوم، تكرار الآية (١/٣/٥/∞)، وتكرار نطاق أ–ب.
- **أذكار من حصن المسلم بتخريج مختصر مدقّق** (٧٦ ذكراً): الصباح والمساء، الاستيقاظ، النوم، ما بعد الصلاة،
  **وأذكار أخرى** (الطعام، اللباس، الخلاء، البيت والمسجد، السفر، السوق، الوضوء، ليلة القدر، الإفطار، العطاس،
  المقابر، نزول المنزل، الاستخارة، الهم والغم، الاستغفار، الصلاة على النبي ﷺ، عيادة المريض، الألم، المطر)
  بعدّادات نقر وتصفير يومي.
- **ورد يومي وختمة** (٣٠/٦٠/٩٠ يوماً): تُحسب الصفحات تلقائياً أثناء القراءة مع مخطط آخر ٧ أيام.
- **مواقيت الصلاة والقبلة** تُحسب محلياً دون اتصال (١٠ طرق حساب، منها أم القرى) مع **تنبيه دخول الوقت**
  والتطبيق مفتوح (أو مثبّتاً في الخلفية حيث يسمح المتصفح) — بلا أي خادم إشعارات. وإن لم تسمح بخدمة الموقع
  يمكنك **إدخال خط العرض والطول يدوياً** (مع قبول الأرقام العربية-الهندية) وتُحفظ على جهازك.
- **اختبار الحفظ**: إخفاء الكلمات بأربعة أوضاع (إيقاف، خفيف، كثيف، **كل الكلمات**) والضغط على أي كلمة
  لإظهارها.
- **ملاحظات شخصية** محفوظة على جهازك فقط، مع بحث وتصفية وتصدير Markdown.
- **صفحة العلامات المرجعية** (`/bookmarks`): كل آية حفظتها للرجوع السريع مع البحث والفتح المباشر والحذف.
- **صفحة التخزين والنسخ الاحتياطي** (`/storage`): التنزيلات الصوتية المخزّنة مع أحجامها وحذفها (ملفاً ملفاً أو
  الكل)، وتقدير مساحة الموقع، وتصدير/استيراد **نسخة JSON واحدة** تجمع العلامات والملاحظات والورد وآخر قراءة
  والصلاة والأذكار والإعدادات (تبقى اللغة وإشعارات الصلاة خارج النسخة) — والبيانات لا تُرسل إلى أي خادم.
- **صفحة حقوق المصادر** (`/sources`، ورابط صغير في التذييل): كل التفسير والترجمة والقارئ والرخصة بوضوح،
  مع بطاقة **«أصحاب الحقوق والمصادر»** بأسمائهم بخط صغير للعزو والتقدير — وذكر الأسماء لا يُسقط حقوقهم
  ولا يمنح ترخيصاً باستخدام محتواهم.
- **واجهة مركّزة**: كل الخيارات الثانوية (البحث، حجم الخط، العلامة، التفسير، التلاوة، الانتقال لصفحة)
  داخل قائمة ☰ واحدة بأيقونات خطية وبأقسام معنونة وإبراز الصفحة الحالية — لا شيء يزاحم نص القرآن.
- **تجربة قراءة مصقولة**: رأس قراءة سياقي واحد (رجوع · اسم السورة والجزء · تنقل بين السور · شريط تقدّم رفيع)
  مع **وضع تركيز** يُخفي الرأس عند النزول ويعيده عند الصعود، و**مظهر ورقي مريح** بجانب الليلي الفاخر
  (يُحفظ اختيارك)، وأيقونات SVG موحّدة بدل الرموز التعبيرية، وأهداف لمس ≥44px على الجوال.
- **بحث أذكى**: حقل بحث موحّد بأيقونة واضحة، وآخر عمليات البحث محفوظة محلياً، واختصار «متابعة القراءة»
  لآخر آية وآخر صفحة مصحف.
- **بطاقات السور** تُبرز آخر قراءة والسور المحفوظة بشارة ذهبية، **وإجراءات الآية** (علامة · تلاوة · نسخ ·
  مشاركة · صورة · ملاحظة) داخل لوحة التفسير مع طيّ نص الآية الطويل وفتحه.
- **بطاقة آية للتصميم** (زر الصورة) جاهزة للمشاركة — تُدرج ترجمة الآية الحالية تلقائياً إن كانت الترجمة ظاهرة —
  ونسخ الآية ومشاركتها، **ورابط آية مباشر** (`/surah/2?a=255&tafsir=1`).
- **روابط حقيقية لكل سورة** (`/surah/2`) و`/juz` و`/bookmarks` و`/sources` و`/storage` مع صفحات SEO
  (sitemap + Open Graph).
- **أداء وتحميل خفيف**: كل الصفحات الثانوية تُقسَّم وتُحمَّل عند الطلب (Lazy + Suspense) فيبقى التحميل الأول
  خفيفاً، وفهرسة البحث تجري في خيط خلفي، والتنزيلات الصوتية في مخزن مستقل لا يمسحها تحديث التطبيق.
- **تطبيق ويب تقدّمي (PWA)** يعمل **بالكامل دون اتصال** بعد أول زيارة: يخزّن Service Worker هيكل التطبيق
  وملفاته (JS/CSS) وخطوطه وبيانات القرآن الأساسية، ثم يخزّن التفاسير والترجمات والتوقيتات عند فتحها؛
  مع اختصارات أيقونة التطبيق (متابعة القراءة · المصحف · البحث).
- **إتاحة (a11y)**: فحص آلي axe لمعايير WCAG 2 A/AA على ١٢ صفحة بلا مخالفات حرجة أو جسيمة، تنقّل
  كامل بلوحة المفاتيح، وتخطيط بلا تمرير أفقي حتى عرض 390px.
- **تقدّم القراءة والعلامات** محفوظة محلياً، ومصحف ليلي فاخر بروح المصاحف المطبوعة.

## 🚀 التشغيل

```bash
git clone https://github.com/dhariq/quran-app.git
cd quran-app
npm install
npm run dev      # التطوير على http://localhost:5199
npm run build    # بناء الإنتاج في dist/ (فحص الأنواع + Vite + صفحات SEO)
npm run preview  # معاينة نسخة الإنتاج

# الجودة والاختبارات
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # TypeScript
npm run audit:data     # تدقيق آلي لبيانات public/data (بلا اتصال بالشبكة)
npm test               # اختبارات الوحدة (Vitest)
npx playwright install chromium firefox webkit
npm run test:e2e       # اختبارات Playwright (حاسب + جوال 390px + فايرفوكس + WebKit)
npm run screenshots    # تحديث لقطات README من نسخة الإنتاج
npm run smoke:live     # فحص مباشر بعد النشر (أو SMOKE_BASE=http://127.0.0.1:4173/quran-app/)
```

**يبني CI (GitHub Actions) تلقائياً على كل دفعة وطلب دمج:** الفحص الثابت، التنسيق، الأنواع، تدقيق
البيانات، اختبارات الوحدة، البناء، ثم اختبارات Playwright على المتصفحات الثلاثة.

**جلب البيانات (اختياري للمساهمين):** `npm run fetch-data` · `npm run fetch-translations` ·
`npm run fetch-dump-tafsirs` · `npm run fetch-translated-tafsirs` · `npm run fetch-segments`.

**التقنيات:** React 19 · TypeScript · Vite · PWA (Service Worker) · Vitest · Playwright ·
`@axe-core/playwright` · ESLint · Prettier — بلا أي خادم خلفي (static, backend-free).

**الاختبارات:** ٩٧ اختبار وحدة (Vitest) + ٨٧ اختبار Playwright (٤٢ على Chromium للحاسب تشمل ٢٧ اختبار
للمزايا و١٥ لاختبارات التخطيط والإتاحة والعمل دون اتصال، و١٥ على جوال 390px، و١٥ على Firefox، و١٥ على WebKit؛
تنجح ٨٥ ويتخطى ٢ فحص التخزين المؤقت الخاص بمحركات Chromium على Firefox/WebKit) + ١٢ فحص
`smoke:live` على النسخة المنشورة، إضافة إلى `npm run audit:data` الذي يتحقق بلا اتصال من اكتمال النص
والصفحات والترجمات والتفاسير وتوقيتات الكلمات.

## 🤝 المساهمة — دعوة خاصة للمطوّرين المسلمين

**﴿ مَن دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ ﴾** — هذا المشروع صدقة جارية، ومساهمتك فيه عبادة
وخدمة لكتاب الله.

**كيف تشارك (لقطة سريعة):**

1. اِفرَع المستودع (Fork) وأنشئ فرعاً واضح الاسم: `git checkout -b feature/اسم-الميزة`
2. عدِّل وأضِف، ثم تأكد أن `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build` ينجح
3. افتح طلب دمج (Pull Request) واشرح ما فعلته — أو افتح Issue لاقتراح فكرة

**الدليل الكامل:** [CONTRIBUTING.md](.github/CONTRIBUTING.md) — وقوالب Issue وPR جاهزة تظهر تلقائياً.

**أفكار مساهمة:**

- **🌍 لغة واجهة جديدة:** ملف واحد `src/i18n/dict/<code>.ts` + سطر في `src/i18n/locales.ts` (أي مفتاح
  ناقص يعود للإنجليزية ثم العربية فلا يتعطّل البناء).
- **🔊 قارئ جديد:** أضِفه في `src/lib/reciters.ts` ثم اجلب توقيتاته بـ `npm run fetch-segments`.
- **📚 تفسير من أهل السنة:** أضِفه في `src/lib/tafsirs.ts` مع سكربت الجلب والمصدر الموثوق.
- **🛠 الجودة والواجهة:** اختبارات، إتاحة، أداء، تحسين القراءة على الشاشات الصغيرة.

**ملاحظات صريحة:**

- تنبيهات الصلاة تعمل والتطبيق مفتوح أو مثبّتاً حيث يسمح المتصفح؛ لا يوجد خادم إشعارات (قرار تصميمي)،
  لذا لا تُرسل إشعارات بعد إغلاق التطبيق بالكامل على بعض الأنظمة (خصوصاً iOS).
- التطبيق يقدّم رواية حفص عن عاصم؛ إضافة روايات أخرى (ورش، قالون، الدوري) تحتاج مصحفاً كاملاً وترقيم
  آيات وتخطيط صفحات خاصاً بها، وهي فكرة مستقبلية.
- لا توجد ترجمات كاملة مفتوحة الرخصة للتفاسير العربية الخمسة نفسها؛ لذلك قُدِّمت الترجمات الكاملة
  للمختصر والسعدي المذكورة أعلاه، ولم تُستخدم ترجمة آلية ولا نصوص ناقصة.
- لم يُضمَّن تفسير الطبري لأن النص الرقمي المتاح لا يخلو من حواشي المحقق المحمية بحقوق ناشر، ولا يمكن
  إزالتها بأمان دون فقد بعض المتن، فتُرك احتياطاً؛ ولا تُنشر تفاسير مخالفة لعقيدة أهل السنة والجماعة.

## 🗂 بنية المشروع

```
quran-app/
├── public/
│   ├── data/            # نص القرآن (حفص)، ١٦ تفسيراً (٥ عربية + ١١ مترجمة)، ٩ ترجمات، ٦٠٤ صفحات، توقيتات ١٠ قراء
│   ├── fonts/           # خطوط عربية محلية (تعمل دون اتصال)
│   └── sw.js            # Service Worker: تخزين الهيكل والملفات والخطوط وبيانات القرآن للعمل دون اتصال
├── src/
│   ├── pages/           # الرئيسية، القراءة، المصحف صفحة بصفحة، البحث، حقوق المصادر، الصلاة، الأذكار، الورد، الملاحظات، العلامات، الأجزاء، التخزين والنسخ الاحتياطي
│   ├── components/      # المشغّل الصوتي، لوحة التفسير (قائمة ١٦ تفسيراً + مقارنة)، الزخارف، القائمة ☰
│   ├── workers/         # عامل البحث في الخلفية (Web Worker)
│   ├── lib/             # البيانات، tafsirs.ts (سجل التفاسير)، translations.ts، البحث ومحرّكه، التمييز، التخزين، النسخ الاحتياطي، الصلاة
│   ├── i18n/            # ٩ قواميس واجهة كاملة (٤٣٦ مفتاحاً) ونظام اللغات والاحتياطي
│   ├── lib/__tests__/ · i18n/dict/__tests__/   # اختبارات الوحدة (Vitest)
│   └── styles.css       # الهوية البصرية (ليل فاخر + ذهبي)
├── e2e/                 # Playwright: home · reader · search · sources · features · cross (تخطيط/إتاحة/دون اتصال)
├── docs/screenshots/    # لقطات README (مولَّدة آلياً)
├── scripts/             # fetch-data · fetch-translations · fetch-dump-tafsirs · fetch-translated-tafsirs · fetch-segments · seo · screenshots · smoke-live
└── .github/workflows/   # CI + النشر على GitHub Pages
```

## 📚 مصادر البيانات

- نص القرآن الكريم (حفص) وصفحات المصحف والترجمات: [alquran.cloud](https://alquran.cloud) و
  [Tanzil](https://tanzil.net).
- التفاسير العربية: [alquran.cloud](https://alquran.cloud) (الميسر والبغوي) و[islamic.app](https://api.islamic.app)
  (القرطبي وابن كثير والسعدي) — يُخزَّن القرطبي سورةً سورة.
- التفاسير المترجمة الكاملة: [QuranEnc](https://quranenc.com) عبر مرآة
  [spa5k/tafsir_api](https://github.com/spa5k/tafsir_api) المثبّتة على الإصدار `v1.4.0` — منشورة وفق
  شروط QuranEnc التي تسمح بالنشر والتضمين مع حفظ النص الأصلي والإسناد إلى `quranenc.com`.
- الصوت: [quranicaudio.com](https://quranicaudio.com) — ملفات السور الكاملة لكل قارئ من القراء العشرة.
- توقيتات الكلمات أثناء التلاوة: منصة [quran.com](https://quran.com) (QDC) — تُخزَّن محلياً للعمل دون اتصال.
- مواقيت الصلاة والقبلة: مكتبة `adhan` (MIT).
- الخطوط: [Fontsource](https://fontsource.org) — محفوظة محلياً.
- القائمة الكاملة بالمؤلفين والتراخيص وأصحاب الحقوق داخل التطبيق في صفحة **حقوق المصادر** (`/sources`).

## 🤝 المساهمون

- **البنغالية / Bengali**: XD Jibon Mahmud ([@XD4RK-W4RR10R](https://github.com/XD4RK-W4RR10R)) — PR #3
- **الإندونيسية / Indonesian**: Flavio Martil ([@flaviomartil](https://github.com/flaviomartil)) —
  الترجمة الأولى في PR #2، وأُكملت مفاتيحها الجديدة لكل المفاتيح الحالية.

## 📜 الرخصة

[MIT](LICENSE) — رُخصّت **لوجه الله** لتعمل فيها الخير بلا استثناء · Licensed **for the sake of Allah** (MIT).

> نصوص القرآن والتفاسير والترجمات والتلاوات تبقى حقوقاً لأصحابها ومصادرها؛ وذكر أسمائهم في صفحة
> **حقوق المصادر** للعزو والتقدير فقط، ولا يُسقط حقاً ولا يمنح ترخيصاً.

> **﴿ وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ﴾** — إن كان هذا المشروع نفعك، فادعُ لمن كتبه.

</div>

---

## ✨ Features

- **Complete Quran** (Hafs 'an Asim) — 114 surahs, 6,236 ayahs with elegant Arabic typography.
- **Page-by-page mushaf** like printed mushafs (604 pages) with ayah-level selection, plus a **30-juz
  index** (`/juz`) with each juz's start, end and reading progress.
- **16 Ahl al-Sunnah wal-Jama'ah tafsirs** — nothing else:
  - **5 Arabic tafsirs**: Ibn Kathir, Sa'di, Muyassar, Qurtubi, Baghawi — with **full-text search inside
    them**; Qurtubi is fetched surah-by-surah on demand.
  - **11 complete translated tafsir editions** (all 114 surahs): *Al-Mukhtasar* in English, French,
    Spanish, Indonesian, Bengali, Turkish and Russian (7), and *As-Sa'di* in Urdu, Indonesian, Turkish
    and Russian (4). All published under the **QuranEnc** terms (original text preserved, source cited
    to `quranenc.com`).
  - Side-by-side **tafsir comparison**, correct RTL/LTR direction per language, and a grouped picker.
- **Translations of the meanings in 9 languages**: English (Saheeh International), Urdu (Jalandhry),
  Bengali (Muhiuddin Khan), Indonesian (Kemenag RI), French (Hamidullah), Spanish (Cortés), Turkish
  (Diyanet), Russian (Kuliev), Malay (Basmeih) — shown under each ayah or below the mushaf page;
  the Arabic text is always the original.
- **Full-text search** across the Quran, **inside all 16 tafsirs**, inside each translation, and an
  **"All translations"** mode that merges hits with per-hit attribution — indexing and querying run in
  a background **Web Worker** so the UI stays responsive.
- **9 UI languages** — Arabic, English, Urdu, Indonesian, Bengali, Turkish, French, Spanish and
  Russian — with **complete dictionaries** (436 keys each), picked from a dropdown, automatic RTL/LTR
  layout. Quran text, surah names, tafsir and reciter names always stay Arabic; any missing key falls
  back to English, then Arabic.
- **Recitation by 10 reciters** with **live word-by-word highlighting** and automatic ayah progression:
  Mishary Alafasy, Abdul Basit (Murattal), Mahmoud Khalil Al-Husary, Siddiq Minshawi, Abdurrahman
  As-Sudais, Abu Bakr Ash-Shaatree, Maher Al-Muaiqly, Yasser Al-Dosari, Saud Ash-Shuraim, Sa'd Al-Ghamdi.
- **Offline recitation audio**: the download button saves a whole surah on the device — listen anywhere without
  internet, and manage downloads from the Storage page.
- **Player upgrades**: playback speed (0.75×–2×), sleep timer, ayah repeat (1/3/5/∞) and A–B range repeat.
- **76 adhkar from Hisn al-Muslim with audited brief references**: morning, evening, waking-up, sleep
  and after-prayer remembrances, **plus everyday adhkar** (food, clothing, restroom, home & mosque,
  travel, market, wudu, Laylat al-Qadr, iftar, sneezing, graveyard, settling in a place, istikhara,
  worry & grief, istighfar, salawat, visiting the sick, pain, rain) with tap counters and daily reset.
- **Daily wird & khatma** (30/60/90 days): pages counted automatically as you read, with a last-7-days chart.
- **Prayer times & qibla** computed on-device offline (10 calculation methods including Umm al-Qura)
  with a **prayer-time notification** while the app is open (or installed in the background where the
  browser permits) — no notification server involved. If you prefer not to share geolocation, **enter
  latitude and longitude manually** (Arabic-Indic digits accepted); the coordinates stay on your device.
- **Memorization test**: hide words in four modes (off, light, heavy, **all words**) and tap any hidden
  word to reveal it.
- **Personal ayah notes** stored only on your device, with search/filter and Markdown export.
- **Bookmarks page** (`/bookmarks`): every saved ayah for quick return, with search, direct open and remove.
- **Storage & backup page** (`/storage`): cached audio downloads with their sizes and per-file or clear-all
  deletion, site storage usage estimate, and **one JSON backup** export/import for bookmarks, notes, wird,
  last read, prayer, adhkar and preferences (UI language and prayer-notification stamp stay out) — your
  data never goes to any server.
- **Sources & rights page** (`/sources`, plus a tiny footer link): every tafsir, translation, reciter and
  license listed transparently, with a dedicated **Rights holders & sources** card naming them in a very
  small font for attribution only — listing names neither waives their rights nor grants a licence to
  reuse their content.
- **Focused, uncluttered UI**: every secondary option (search, font size, bookmark, tafsir, recitation,
  page jump) is tucked into one ☰ menu with line icons, labeled sections and active-page highlighting —
  nothing competes with the Quran text.
- **Polished reading experience**: one contextual reading header (back · surah & juz · surah navigation ·
  thin progress bar) with **focus mode** that hides it on scroll down and restores it on scroll up, a
  **comfortable paper theme** alongside the luxury night one (your choice is saved), unified SVG icons
  instead of emoji, and ≥44px touch targets on mobile.
- **Smarter search**: a unified search field with a clear icon, locally saved recent searches, and a
  "continue reading" shortcut to your last ayah and last mushaf page.
- **Surah cards** mark your last-read and bookmarked surahs with a gold badge, and **ayah actions**
  (bookmark · recite · copy · share · image · note) now live inside the tafsir panel alongside a
  collapsible long-ayah reference.
- **Ayah image card** (image button) ready to share — it includes the current ayah's translation whenever a
  translation is shown — plus ayah copy & share, and a **direct ayah link** (`/surah/2?a=255&tafsir=1`).
- **Real routes per surah** (`/surah/2`), `/juz`, `/bookmarks`, `/sources` and `/storage` with SEO pages
  (sitemap + Open Graph).
- **Lean loading & performance**: every secondary route is code-split and lazy-loaded behind Suspense so
  the first load stays light; search indexing runs on a background thread, and audio downloads live in a
  cache separate from the app shell so app updates never wipe them.
- **PWA** — fully offline after the first visit: the service worker precaches the app shell, JS/CSS
  bundles, fonts and core Quran data, then caches tafsirs, translations and timings as they are opened;
  app-icon **shortcuts** (continue reading · mushaf · search).
- **Accessibility (a11y)**: automated axe checks for WCAG 2 A/AA on 12 pages with no critical or serious
  violations, full keyboard navigation, and layouts with no horizontal overflow down to 390px.
- **Reading progress & bookmarks** saved locally, in a luxury night design inspired by printed mushafs.

## 🚀 Getting started

```bash
git clone https://github.com/dhariq/quran-app.git
cd quran-app
npm install
npm run dev      # dev server on http://localhost:5199
npm run build    # production build in dist/ (typecheck + Vite + SEO pages)
npm run preview  # preview the production build

# Quality & tests
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # TypeScript
npm run audit:data     # offline audit of public/data (Quran, pages, translations, tafsirs, timings)
npm test               # unit tests (Vitest)
npx playwright install chromium firefox webkit
npm run test:e2e       # Playwright e2e (desktop + 390px mobile + Firefox + WebKit)
npm run screenshots    # refresh README screenshots from the production build
npm run smoke:live     # live smoke after deployment (or SMOKE_BASE=http://127.0.0.1:4173/quran-app/)
```

**CI (GitHub Actions) runs on every push and pull request:** lint, formatting, typecheck, data audit,
unit tests, build, then Playwright e2e tests on all three browser engines.

**Data scripts (optional for contributors):** `npm run fetch-data` · `npm run fetch-translations` ·
`npm run fetch-dump-tafsirs` · `npm run fetch-translated-tafsirs` · `npm run fetch-segments`.

**Stack:** React 19 · TypeScript · Vite · PWA (Service Worker) · Vitest · Playwright ·
`@axe-core/playwright` · ESLint · Prettier — static, backend-free.

**Tests:** 97 Vitest unit tests + 87 Playwright tests (42 on desktop Chromium: 27 feature tests + 15
layout/a11y/offline checks; 15 on 390px mobile; 15 on Firefox; 15 on WebKit — 85 pass and 2 skip only the
Chromium-specific offline-cache assertion on Firefox/WebKit) + 12 `smoke:live` checks against the
deployed site, plus `npm run audit:data`, which verifies offline that Quran text, pages, translations,
tafsirs and word timings are complete.

## 🤝 Contributing — a special invitation to Muslim developers

**"Whoever guides to good will have a reward like that of the one who does it"** — this project is an
ongoing charity; contributing to it is an act of worship and service to the Book of Allah.

Fork → `git checkout -b feature/your-feature` → make sure
`npm run lint && npm run format:check && npm run typecheck && npm test && npm run build` passes →
open a Pull Request (or an Issue to propose an idea first).

**Full guide:** [CONTRIBUTING.md](.github/CONTRIBUTING.md) — Issue and PR templates are included.

**Contribution ideas:**

- **🌍 New UI language:** one file `src/i18n/dict/<code>.ts` + one line in `src/i18n/locales.ts` (any
  missing key falls back to English, then Arabic, so the build never breaks).
- **🔊 New reciter:** register in `src/lib/reciters.ts`, then fetch timings with
  `npm run fetch-segments`.
- **📚 Sunni tafsir:** add it in `src/lib/tafsirs.ts` with its fetch script and trusted source.
- **🛠 Quality & UI:** tests, accessibility, performance, small-screen reading polish.

**Honest notes:**

- Prayer notifications fire while the app is open or installed where the browser permits; there is no
  notification server by design, so notifications are not delivered after the app is fully closed on
  some platforms (notably iOS).
- The app ships the Hafs 'an Asim riwaya; adding other qira'at (Warsh, Qalun, Durri) needs its own
  complete Quran text, ayah numbering and page layout and remains a future idea.
- Complete openly licensed translations of the 5 Arabic tafsirs themselves do not exist; the complete
  Al-Mukhtasar and As-Sa'di translations listed above are provided instead, with no machine or partial
  translations.
- Tabari is not included: the available digital text carries copyrighted editor footnotes that cannot be
  reliably stripped without risking the matn, so it was omitted out of caution; tafsirs outside Ahl
  al-Sunnah wal-Jama'ah are never included.

## 🗂 Project structure

```
quran-app/
├── public/
│   ├── data/            # Quran text (Hafs), 16 tafsirs (5 Arabic + 11 translated), 9 translations, 604 pages, 10 reciters' timings
│   ├── fonts/           # Local Arabic fonts (offline-ready)
│   └── sw.js            # Service worker: precaches shell, bundles, fonts and core Quran data for offline use
├── src/
│   ├── pages/           # Home, Reader, page mushaf, Search, Sources & rights, Prayer, Adhkar, Wird, Notes, Bookmarks, Juz, Storage & backup
│   ├── components/      # Audio player, tafsir panel (16-tafsir picker + compare), ornaments, ☰ menu
│   ├── workers/         # Background search worker (Web Worker)
│   ├── lib/             # Data loading, tafsirs.ts registry, translations.ts, search + engine, karaoke, store, backup, prayer
│   ├── i18n/            # 9 complete UI dictionaries (436 keys each) and the language/fallback system
│   ├── lib/__tests__/ · i18n/dict/__tests__/   # unit tests (Vitest)
│   └── styles.css       # Visual identity (luxury night + gold)
├── e2e/                 # Playwright: home · reader · search · sources · features · cross (layout/a11y/offline)
├── docs/screenshots/    # README screenshots (generated automatically)
├── scripts/             # fetch-data · fetch-translations · fetch-dump-tafsirs · fetch-translated-tafsirs · fetch-segments · seo · screenshots · smoke-live
└── .github/workflows/   # CI + GitHub Pages deployment
```

## 📚 Data sources

- Quran text (Hafs), mushaf pages and translations: [alquran.cloud](https://alquran.cloud) and
  [Tanzil](https://tanzil.net).
- Arabic tafsirs: [alquran.cloud](https://alquran.cloud) (Muyassar, Baghawi) and
  [islamic.app](https://api.islamic.app) (Qurtubi, Ibn Kathir, Sa'di) — Qurtubi is stored surah-by-surah.
- Complete translated tafsirs: [QuranEnc](https://quranenc.com) via the pinned
  [spa5k/tafsir_api](https://github.com/spa5k/tafsir_api) mirror (`v1.4.0`) — published under the
  QuranEnc terms that allow publishing and embedding while preserving the original text and citing
  `quranenc.com`.
- Audio: [quranicaudio.com](https://quranicaudio.com) — full-surah MP3 files for all 10 reciters.
- Word-by-word timings: [quran.com](https://quran.com) (QDC) — stored locally for offline use.
- Prayer times & qibla: the `adhan` library (MIT).
- Fonts: [Fontsource](https://fontsource.org) — stored locally.
- The full list of authors, licenses and rights holders is inside the app on the **Sources & rights**
  page (`/sources`).

## 🤝 Contributors

- **Bengali / البنغالية**: XD Jibon Mahmud ([@XD4RK-W4RR10R](https://github.com/XD4RK-W4RR10R)) — PR #3
- **Indonesian / الإندونيسية**: Flavio Martil ([@flaviomartil](https://github.com/flaviomartil)) —
  original translation in PR #2, completed for all current keys.

## 📜 License

[MIT](LICENSE) — licensed **for the sake of Allah** to do good without restriction.

> Quran text, tafsirs, translations and recitations remain the property of their respective rights
> holders and sources; naming them on the **Sources & rights** page is attribution only and neither
> waives their rights nor grants a licence.
