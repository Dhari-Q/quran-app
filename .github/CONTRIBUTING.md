# 🤝 المساهمة في المصحف الشريف · Contributing

<div dir="rtl">

## قبل أن تبدأ

هذا المشروع **صدقة جارية لوجه الله**، وليس مشروعاً تجارياً. ساهم بما ينفع الناس ويرضي الله:

- **المحتوى الشرعي**: تفاسير **أهل السنة والجماعة فقط**، مع ذكر المصدر والترخيص.
- **بلا خادم أو تتبع**: التطبيق ثابت (static) ويعمل دون اتصال — لا تُضِف backend أو تحليلات أو إعلانات.
- **بساطة الواجهة**: نص القرآن أولاً؛ الخيارات الثانوية تُخبَّأ في قائمة ☰.
- **النصوص العربية** (القرآن، أسماء السور، أسماء التفاسير والقراء) تبقى عربية في كل اللغات.

## خطوات المساهمة

1. اِفرَع المستودع (Fork) ثم:
   ```bash
   git clone https://github.com/<your-user>/quran-app.git
   cd quran-app
   npm install
   git checkout -b feature/اسم-الميزة
   ```
2. عدِّل، ثم تأكد أن كل شيء ينجح:
   ```bash
   npm run lint
   npm run format:check
   npm run typecheck
   npm test
   npm run build
   ```
   ولميزات الواجهة: `npx playwright install chromium` ثم `npm run test:e2e` بعد البناء.
   ٣. افتح **Pull Request** واشرح: ماذا، ولماذا، وكيف اختبرته (لقطات شاشة للواجهة مرحّب بها).
4. لأي فكرة أو سؤال: افتح **Issue** — لا تبدأ عملاً كبيراً قبل اتفاق مبدئي.

## إضافة لغة جديدة (مناسبة للمبتدئين)

1. انسخ `src/i18n/dict/en.ts` إلى `src/i18n/dict/<code>.ts` وترجم القيم.
2. أضِف سطراً واحداً في `src/i18n/locales.ts`.
3. أي مفتاح غير مترجم يعود تلقائياً إلى الإنجليزية ثم العربية — البناء لا يتعطّل.
   شغّل `npm run typecheck` للتأكد من أنواع المفاتيح.

التفاصيل في [Issue #1](https://github.com/dhariq/quran-app/issues/1).

## إضافة قارئ أو تفسير

- **قارئ**: أضِفه في `src/lib/audio.ts` (أو ما يقابله) مع رابط ملفات السورة الكاملة، وتأكد من العمل دون اتصال.
- **تفسير**: أضِف البيانات في `public/data/` وسجّله في `src/components/TafsirPanel.tsx` و`scripts/fetch-data.mjs`،
  مع **توثيق المصدر والترخيص** في README وصفحة حقوق المصادر.

## الأسلوب

- TypeScript صارم، بلا `any` غير مبرر.
- احترم RTL/LTR: استخدم `dir` من `useI18n()` لا `lang === 'ar'`.
- اختبر على الجوال (أصغر شاشة) وعلى الحاسوب.

</div>

## Before you start

This project is a **sadaqa jariya for the sake of Allah**, not a commercial product. Contribute what benefits people:

- **Religious content**: **Ahl al-Sunnah wal-Jama'ah tafsirs only**, with source and license documented.
- **No backend, no tracking**: the app is static and offline-first — no analytics, ads, or servers.
- **Simple UI**: Quran text first; secondary options live in the ☰ menu.
- **Arabic texts** (Quran, surah names, tafsir and reciter names) stay Arabic in every language.

## Steps

1. Fork, clone, `npm install`, then `git checkout -b feature/your-feature`.
2. Make your change and verify:
   `npm run lint && npm run format:check && npm run typecheck && npm test && npm run build`
   and for UI changes `npx playwright install chromium` then `npm run test:e2e` after the build.
3. Open a **Pull Request** explaining what, why, and how you tested it (screenshots welcome).
4. For ideas, open an **Issue** first — please agree on large changes before starting.

## Add a language (beginner friendly)

Copy `src/i18n/dict/en.ts` to `src/i18n/dict/<code>.ts`, translate the values, and add one line to
`src/i18n/locales.ts`. Any untranslated key falls back to English, then Arabic, so the build never
breaks; `npm run typecheck` still checks the key types.
Details in [Issue #1](https://github.com/dhariq/quran-app/issues/1).

## Add a reciter or tafsir

- **Reciter**: register the full-surah audio URLs and verify offline behavior.
- **Tafsir**: add the data under `public/data/`, register it in `src/components/TafsirPanel.tsx`,
  `src/lib/translations.ts` (for translations) and the fetch scripts, and **document the source and license**
  in the README and on the sources & rights page (`src/pages/Sources.tsx`).
- **Tests**: add a Vitest test for logic changes (`src/**/__tests__/*.test.ts`) and cover UI flows in `e2e/`.

## Style

- Strict TypeScript, no unjustified `any`.
- Respect RTL/LTR: use `dir` from `useI18n()`, never `lang === 'ar'`.
- Test on mobile (smallest screen) and desktop.
