---
name: 🌍 إضافة لغة · Add a language
about: ترجم واجهة التطبيق إلى لغتك · Translate the UI into your language
title: '[i18n] '
labels: good first issue, help wanted, i18n
---

<div dir="rtl">

## اللغة

<!-- اسم اللغة والرمز، مثل: التركية — tr -->

## الخطوات

1. انسخ `src/i18n/dict/en.ts` إلى `src/i18n/dict/<code>.ts` وترجم القيم.
2. أضِف سطراً في `src/i18n/locales.ts`.
3. أي مفتاح غير مترجم يعود تلقائياً إلى الإنجليزية ثم العربية — لا يتعطّل البناء.
4. جرّب `npm run dev` ثم بدّل اللغة من 🌐.

## ملاحظات

- النصوص العربية (القرآن، أسماء السور، التفاسير والقراء) **تبقى عربية**.
- راجع [CONTRIBUTING.md](../CONTRIBUTING.md).

</div>

## Language

<!-- Language name and code, e.g. Turkish — tr -->

## Steps

1. Copy `src/i18n/dict/en.ts` to `src/i18n/dict/<code>.ts` and translate the values.
2. Add one line in `src/i18n/locales.ts`.
3. Any untranslated key falls back to English, then Arabic — the build never breaks.
4. Test with `npm run dev`, switching from 🌐.

## Notes

- Arabic texts (Quran, surah names, tafsirs, reciters) **stay Arabic**.
- See [CONTRIBUTING.md](../CONTRIBUTING.md).
