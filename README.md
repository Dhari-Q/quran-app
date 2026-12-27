<div dir="rtl">

# 📖 المصحف الشريف — Quran App

### لوجه الله · صدقة جارية

صُنع هذا التطبيق **لوجه الله** خدمةً لكتابه تعالى، وهو **مفتوح المصدر بالكامل** بلا أي حقوق مادية —
يُشارَك فيه ويُنسخ ويُطوَّر بحرية، وكل مساهمة فيه صدقة جارية لصاحبها بإذن الله.

</div>

### For the sake of Allah · Sadaqa Jariya

This app is built **for the sake of Allah** to serve His Book. It is **fully open source** with no
monetization — feel free to use, fork, and extend it. Every contribution is an ongoing charity
(*sadaqa jariya*) for its author, by Allah's permission.

![CI](https://github.com/dhariq/quran-app/actions/workflows/ci.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/license-MIT-gold)
![PWA](https://img.shields.io/badge/PWA-offline%20ready-2f8f76)

## 🌐 جرّب الآن / Try it now

**https://dhariq.github.io/quran-app/** — يعمل مباشرة من المتصفح على الجوال والحاسوب، ويُثبَّت كتطبيق (PWA).

**Live demo** — runs straight in the browser on phone & desktop; installable as an app.

### 📸 لقطات / Screenshots

| الرئيسية · Home | ترجمات المعاني · Translations |
|---|---|
| ![Home](docs/screenshots/home.png) | ![Translation of the meanings](docs/screenshots/translation.png) |
| **تفسير الطبري · Tabari tafsir** | **البحث في كتب التفسير · Tafsir search** |
| ![Tafsir panel](docs/screenshots/tafsir.png) | ![Tafsir search](docs/screenshots/search-tafsir.png) |
| **المصحف صفحة بصفحة · Page mushaf** | **أوقات الصلاة والقبلة · Prayer & qibla** |
| ![Mushaf page](docs/screenshots/mushaf.png) | ![Prayer times and qibla](docs/screenshots/prayer.png) |
| **فهرس الأجزاء · Juz index** | **العلامات المرجعية · Bookmarks** |
| ![Juz index](docs/screenshots/juz.png) | ![Bookmarks](docs/screenshots/bookmarks.png) |

> اللقطات مُولَّدة آلياً من نسخة الإنتاج عبر `npm run build && npm run screenshots` ·
> Screenshots are generated automatically from the production build.

---

<div dir="rtl">

## ✨ المزايا

- **قراءة كاملة** برواية حفص عن عاصم — ١١٤ سورة و٦٢٣٦ آية، بخط عربي فاخر
- **مصحف صفحة بصفحة** كما في المطبوعات القياسية (٦٠٤ صفحات) مع وضع الآيات، و**فهرس الأجزاء الثلاثين** (`/juz`) ببداية كل جزء ونهايته وتقدّم قراءته من وردك
- **ثمانية تفاسير من أهل السنة والجماعة**: الطبري (جامع البيان) · القرطبي (الجامع لأحكام القرآن) ·
  ابن كثير · السعدي · الميسر · الجلالين · البغوي · الوسيط — **بحث شامل داخل كتب التفسير**،
  والطبري والقرطبي يُحمَّلان سورةً سورة عند الحاجة، ولا سطر واحد من كتب غير أهل السنة
- **ترجمات معاني القرآن بثماني لغات**: الإنجليزية (Saheeh International) · الأردية · الإندونيسية ·
  الفرنسية · الإسبانية · التركية · الروسية · الملايوية — تُعرض تحت كل آية أو تحت صفحة المصحف،
  مع **بحث نصي داخل كل ترجمة**، والنص العربي هو الأصل دائماً
- **تلاوة بصوت أشهر القراء** مع **تمييز الكلمة أثناء التلاوة** (كاريوكي) وانتقال تلقائي بين الآيات
  — العفاسي · عبد الباسط · الحصري · المنشاوي · السديس · الشاطري
- **وضع التسميع والحفظ**: تكرار الآية (١/٣/٥/∞) بفاصل قصير بين الدورات مع عدّاد الدورات،
  و**إخفاء النص** لاختبار الحفظ (اضغط أي آية لكشفها)
- **تنزيل التلاوة دون اتصال**: زر ⬇ في المشغل يحفظ صوت السورة كاملًا في الجهاز،
  والنصوص والتوقيتات تُخبَّأ تلقائياً — استمع في أي مكان بلا إنترنت
- **تقوية المشغّل**: سرعة التلاوة (٠٫٧٥× – ٢×)، مؤقّت نوم، وتكرار مقطع أ–ب
- **أذكار المسلم** من صحيح السنة: الصباح والمساء والاستيقاظ والنوم وبعد الصلاة، **وأذكار أخرى للحياة اليومية**
  (الطعام، الخلاء، المنزل والمسجد، السفر، الهم والكرب، الاستغفار، الصلاة على النبي ﷺ، عيادة المريض، المطر) بعدّاد لمس وتصفير يومي
- **ورد يومي وختمة** (٣٠/٦٠/٩٠ يوماً): تُحتسب الصفحات تلقائياً أثناء القراءة، مع إحصاء آخر ٧ أيام
- **أوقات الصلاة والقبلة** تُحسب على جهازك دون إنترنت (أم القرى وغيره) مع تنبيه عند دخول الوقت
- **ملاحظات شخصية على الآيات** محفوظة على جهازك فقط مع **بحث وتصفية** داخل ملاحظاتك وتصدير Markdown
- **صفحة العلامات المرجعية** (`/bookmarks`): كل آية حفظتها للرجوع السريع مع بحث وفتح مباشر وحذف — محفوظة على جهازك فقط
- **اختبار الحفظ بإخفاء الكلمات** بأربعة أوضاع: متوقف · خفيف · كثيف · **كل الكلمات** — اضغط الكلمة المخفية لكشفها
- **صفحة المصادر والتراخيص** (`/sources`): كل تفسير وترجمة وقارئ وترخيص في مكان واحد بشفافية
- **واجهة بأربع لغات** عربية/إنجليزية/إندونيسية/بنغالية مع قائمة 🌐 لاختيار اللغة مباشرة (بلا ضغطات دورية) — يتبع الاتجاه تلقائياً (RTL/LTR)، وأي مفتاح غير مترجم يعود للإنجليزية ثم العربية
- **واجهة نظيفة ومركّزة**: كل الخيارات الثانوية (بحث، حجم الخط، علامة، تفسير، تلاوة، انتقال)
  مخبّئة في قائمة ☰ واحدة — لا شيء يزاحم نص القرآن
- **بحث شامل** في نص القرآن كاملاً، وفي كتب التفسير، و**في ترجمات المعاني** بثماني لغات + نسخ ومشاركة الآية مع **رابط مباشر للآية** (`/surah/2?a=255`)
- **بطاقة آية كصورة**: زر 🖼️ يصمّم الآية في بطاقة فاخرة جاهزة للنشر على واتساب وغيره
- **روابط حقيقية لكل سورة** (`/surah/2`) و`/juz` و`/bookmarks` مع صفحات مُفهرسة لمحركات البحث (sitemap + OG)
- **تطبيق ويب لامس (PWA)** يعمل دون اتصال بعد أول زيارة، مع **اختصارات** من أيقونة التطبيق (متابعة القراءة · المصحف · البحث)
- **متابعة القراءة** وعلامات مرجعية محفوظة محلياً
- وضع ليلي فاخر مستوحى من المصحف المطبوع (كحلي/زمردي + ذهبي)

</div>

## ✨ Features

- **Complete Quran** (Hafs 'an Asim) — 114 surahs, 6,236 ayahs with elegant Arabic typography
- **Page-by-page mushaf** like printed mushafs (604 pages) with ayah-level selection, plus a **30-juz index** (`/juz`) with each juz's start, end and reading progress
- **Eight Sunni tafsirs** — Tabari (*Jami' al-Bayan*), Qurtubi (*Al-Jami' li-Ahkam al-Quran*), Ibn Kathir, Sa'di,
  Muyassar, Jalalayn, Baghawi, Waseet — **full-text search inside tafsir books**; Tabari and Qurtubi are fetched
  surah-by-surah on demand. Ahl al-Sunnah wal-Jama'ah only, nothing else
- **Translations of the meanings in 8 languages** — English (Saheeh International), Urdu, Indonesian, French,
  Spanish, Turkish, Russian, Malay — shown under each ayah or below the mushaf page, with **full-text search inside each translation**; the Arabic text is always the original
- **Recitation by renowned reciters** with **live word-by-word highlighting** and automatic ayah progression
- **Memorization mode**: repeat an ayah (1/3/5/∞) with a short pause between cycles and a cycle counter,
  plus **hide-the-text** to test your memorization (tap any ayah to reveal it)
- **Offline recitation audio**: the ⬇ button in the player saves the whole surah's audio on the device,
  and texts/timings are cached automatically — listen anywhere without internet
- **Player upgrades**: playback speed (0.75× – 2×), sleep timer, and A–B range repeat
- **Authentic adhkar**: morning, evening, waking-up, sleep and after-prayer remembrances from the Sunnah, **plus everyday adhkar** (food, restroom, home & mosque, travel, worry & grief, istighfar, salawat, visiting the sick, rain) with tap counters and daily reset
- **Daily wird & khatma** (30/60/90 days): pages are counted automatically as you read, with a last-7-days chart
- **Prayer times & qibla** computed on-device offline (Umm al-Qura and more) with a time-entry notification
- **Personal ayah notes** stored only on your device, with **search/filter** and Markdown export
- **Bookmarks page** (`/bookmarks`): every ayah you saved for quick return, with search, direct open and remove — stored only on your device
- **Word-hiding memorization test** with four modes: off, light, heavy and **all words** — tap a hidden word to reveal it
- **Sources & licenses page** (`/sources`): every tafsir, translation, reciter and license listed transparently
- **Four UI languages** — Arabic, English, Indonesian (complete) and Bengali, picked from a 🌐 language list (no cycling), with automatic RTL/LTR layout; any untranslated key falls back to English, then Arabic
- **Focused, uncluttered UI**: every secondary option (search, font size, bookmark, tafsir,
  recitation, page jump) is tucked into one ☰ menu — nothing competes with the Quran text
- **Full-text search** across the Quran, **inside all tafsir books, and inside translations of the meanings** in all 8 languages + copy & share ayahs with a **direct ayah link** (`/surah/2?a=255&tafsir=1`)
- **Ayah image card**: 🖼️ renders the ayah as a designed card ready to share
- **Real routes per surah** (`/surah/2`), `/juz`, `/bookmarks` and `/sources` with SEO pages (sitemap + Open Graph)
- **PWA** — installable and fully offline after the first visit, with app-icon **shortcuts** (continue reading · mushaf · search)
- **Reading progress & bookmarks** saved locally
- **Automated quality**: Vitest unit tests, Playwright end-to-end tests, ESLint + Prettier, GitHub Actions CI
- Luxury night UI inspired by printed mushafs

---

<div dir="rtl">

## 🚀 التشغيل

```bash
git clone https://github.com/dhariq/quran-app.git
cd quran-app
npm install
npm run dev      # التطوير على http://localhost:5173
npm run build    # بناء الإنتاج في dist/ (فحص الأنواع + Vite + صفحات SEO)
npm run preview  # معاينة نسخة الإنتاج

# الجودة والاختبارات
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # TypeScript
npm test               # اختبارات الوحدة (Vitest)
npm run test:e2e       # اختبارات الطرفين (Playwright) — يتطلب: npx playwright install chromium
```

**يبني CI (GitHub Actions) تلقائياً على كل دفعة وطلب دمج:** الفحص الثابت، التنسيق، الأنواع، اختبارات الوحدة، البناء، ثم اختبارات Playwright.

</div>

## 🚀 Getting started

```bash
git clone https://github.com/dhariq/quran-app.git
cd quran-app
npm install
npm run dev      # dev server on http://localhost:5173
npm run build    # production build in dist/ (typecheck + Vite + SEO pages)
npm run preview  # preview the production build

# Quality & tests
npm run lint           # ESLint
npm run format:check   # Prettier
npm run typecheck      # TypeScript
npm test               # unit tests (Vitest)
npm run test:e2e       # end-to-end tests (Playwright) — needs: npx playwright install chromium
```

**CI (GitHub Actions) runs on every push and pull request:** lint, formatting, typecheck, unit tests, build, then Playwright e2e tests.

**التقنيات / Stack:** React 19 · TypeScript · Vite · PWA (Service Worker) · Vitest · Playwright · ESLint · Prettier — بلا أي خادم خلفي (static, backend-free).

**اختبارات / Tests:** ٦٥ اختبار وحدة (تنسيق، بحث القرآن والتفسير والترجمات، فهرس الأجزاء، تخزين وعلامات مرجعية، ورد، صلاة، أذكار، تمييز الكلمات، الترجمات، تطابق قواميس اللغات والاحتياطي واكتمال الإندونيسية) و١٩ اختبار Playwright على نسخة الإنتاج الفعلية (الرئيسية وقائمة اللغات، القراءة، البحث في القرآن والتفسير والترجمات، العلامات المرجعية، فهرس الأجزاء، المصادر، الأذكار، الصلاة، الورد، المصحف) — 65 unit tests + 19 Playwright e2e tests. وبعد كل نشر: `npm run smoke:live` يتحقق من النسخة المنشورة مباشرة (الرئيسية، رابط آية مع الطبري والقرطبي، الترجمة، البحث في التفسير، البحث في الترجمات، العلامات المرجعية، المصادر، الأذكار، فهرس الأجزاء، قائمة اللغات) — 10 live checks.

---

<div dir="rtl">

## 🤝 المساهمة — دعوة خاصة للمطوّرين المسلمين

**﴿ مَن دَلَّ عَلَى خَيْرٍ فَلَهُ مِثْلُ أَجْرِ فَاعِلِهِ ﴾** — هذا المشروع صدقة جارية، ومساهمتك فيه عبادة وخدمة لكتاب الله.

**كيف تشارك (لقطة سريعة):**

1. اِفرَع المستودع (Fork) وأنشئ فرعاً باسم وضوح لغزك: `git checkout -b feature/اسم-الميزة`
2. عدِّل وأضِف، ثم تأكد أن `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build` ينجح
3. افتح طلب دمج (Pull Request) واشرح ما فعلته — أو افتح Issue لاقتراح فكرة

**الدليل الكامل:** [CONTRIBUTING.md](.github/CONTRIBUTING.md) — وقوالب Issue وPR جاهزة تظهر تلقائياً عند الفتح.

**أضِف لغتك في نحو ساعة** (مناسبة للمبتدئين): Issue
[#1 ترجم الواجهة إلى لغتك](https://github.com/dhariq/quran-app/issues/1) — ملف واحد
`src/i18n/dict/<code>.ts` + سطر واحد في `src/i18n/locales.ts`، وأي مفتاح غير مترجم يعود
تلقائياً إلى الإنجليزية ثم العربية (لا يتعطّل البناء).

**أفكار مرحّب بها (خارطة طريق مفتوحة):**

| المجال | أفكار |
|---|---|
| 🌍 الترجمة (i18n) | لغات واجهة إضافية: أردو، تركية، فرنسية، إسبانية… — **[Issue #1](https://github.com/dhariq/quran-app/issues/1) مفتوح الآن** |
| 🔊 التلاوة | روايات أخرى (ورش، قالون، الدوري)، وضع الترتيل، تسجيل التلاوة |
| 🕌 عبادات أخرى | أذكار الصباح والمساء، أوقات الصلاة، اتجاه القبلة، تقويم هجري |
| 🎨 التصميم وتجربة المستخدم | تحسين وضع القراءة، مقارنة التفاسير، دعم الشاشات الصغيرة |
| 📚 المحتوى | مصادر تفسير إضافية **من أهل السنة والجماعة فقط**، مقالات، تفسير موضوعي |
| ⚡ الأداء والجودة | اختبارات آلية، تحسين حجم الحزم، إصلاح الأخطاء، دعم قارئات الشاشة |

</div>

## 🤝 Contributing — a special invitation to Muslim developers

**"Whoever guides to good will have a reward like that of the one who does it"** — this project is an
ongoing charity; contributing to it is an act of worship and service to the Book of Allah.

Fork → `git checkout -b feature/your-feature` → make sure
`npm run lint && npm run format:check && npm run typecheck && npm test && npm run build` passes →
open a Pull Request (or an Issue to propose an idea first).

**Full guide:** [CONTRIBUTING.md](.github/CONTRIBUTING.md) — Issue and PR templates are included.

**Add your language in about an hour** (beginner friendly): Issue
[#1 Translate the app UI into your language](https://github.com/dhariq/quran-app/issues/1) — one file
`src/i18n/dict/<code>.ts` + one line in `src/i18n/locales.ts`; any untranslated key falls back to
English, then Arabic, so the build never breaks.

**Open ideas (roadmap):** additional UI languages (Urdu, Turkish, French, Spanish) — **[Issue #1](https://github.com/dhariq/quran-app/issues/1) is open** ·
additional qira'at (Warsh, Qalun, Durri) · adhan times & qibla · more **Sunni-only** tafsir sources ·
automated tests · a11y & small-screen polish.

---

<div dir="rtl">

## 🗂 بنية المشروع

```
quran-app/
├── public/
│   ├── data/            # نص القرآن، التفاسير (٨)، الترجمات (٨)، صفحات المصحف (٦٠٤)، توقيتات الكلمات
│   ├── fonts/           # خطوط عربية محلية (تعمل دون اتصال)
│   └── sw.js            # Service Worker للعمل دون اتصال
├── src/
│   ├── pages/           # الرئيسية، القراءة، المصحف صفحة بصفحة، البحث، المصادر، الصلاة، الأذكار، الورد، الملاحظات، العلامات المرجعية، فهرس الأجزاء
│   ├── components/      # المشغّل الصوتي، لوحة التفسير، الزخارف، القائمة ☰
│   ├── lib/             # البيانات، الترجمات، البحث، التمييز (karaoke)، التخزين المحلي، التنسيق
│   ├── i18n/            # القواميس (عربي/إنجليزي/إندونيسي/بنغالي) ونظام اللغات
│   ├── lib/__tests__/ · i18n/dict/__tests__/   # اختبارات الوحدة (Vitest)
│   └── styles.css       # الهوية البصرية (ليل فاخر + ذهبي)
├── e2e/                 # اختبارات Playwright من طرف لطرف
├── docs/screenshots/    # لقطات README (مولَّدة آلياً)
├── scripts/             # جلب البيانات والترجمات والتفاسير، صفحات SEO، لقطات الشاشة
└── .github/workflows/   # CI + النشر على GitHub Pages
```

## 🗂 Project structure

```
quran-app/
├── public/data/     # Quran text, 8 tafsirs, 8 translations, 604-page mushaf, word-by-word timings
├── public/fonts/    # Local Arabic fonts (offline-ready)
├── src/pages/       # Home, Reader, page mushaf, Search, Sources, Prayer, Adhkar, Wird, Notes, Bookmarks, Juz
├── src/components/  # Audio player, tafsir panel, ornaments, ☰ menu
├── src/lib/         # Data loading, translations, search, karaoke, storage, formatting
├── src/i18n/        # Dictionaries (Arabic/English/Indonesian/Bengali) and language system
├── e2e/             # Playwright end-to-end specs
├── docs/screenshots/# README screenshots (generated automatically)
└── scripts/         # Data/translation/tafsir fetch, SEO pages, screenshot capture
```

## 📚 مصادر البيانات / Data sources

- نص القرآن والتفاسير الستة الأصلية والترجمات: [alquran.cloud](https://alquran.cloud) (رواية حفص، ترجمات معاني معتمدة)
- تفسيرا الطبري والقرطبي: [islamic.app](https://api.islamic.app) — يُخزَّنان سورةً سورة
- الصوت: [quranicaudio.com](https://quranicaudio.com) — ملفات السور الكاملة لكل قارئ
- توقيتات الكلمات أثناء التلاوة: منصة [quran.com](https://quran.com) (QDC) — تُخزَّن محلياً للعمل دون اتصال
- القائمة الكاملة بالتراخيص والتفاصيل داخل التطبيق في صفحة **المصادر** (`/sources`)

## 🤝 المساهمون / Contributors

- **البنغالية / Bengali**: XD Jibon Mahmud ([@XD4RK-W4RR10R](https://github.com/XD4RK-W4RR10R)) — PR #3
- **الإندونيسية / Indonesian**: Flavio Martil ([@flaviomartil](https://github.com/flaviomartil)) — الترجمة الأولى في PR #2، وأُكملت مفاتيحها الجديدة · original PR #2 translation, completed for all current keys

## 📜 الرخصة / License

[MIT](LICENSE) — رُخصّت **لوجه الله** لتعمل فيها الخير بلا استثناء · Licensed **for the sake of Allah** (MIT).

---

<div dir="rtl">

> **﴿ وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ﴾** — إن كان هذا المشروع نفعك، فادعُ لمن كتبه.

</div>
