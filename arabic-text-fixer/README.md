# arabic-text-fixer

Fix Arabic text that comes out as separate letters, written backwards, in apps and engines with no Arabic support.

```js
const { fix, unfix } = require('arabic-text-fixer');

fix('سلام لا 3.5 (Ahmad)');   // '(Ahmad) 3.5 ﻻ ﻡﻼﺳ'
unfix('(Ahmad) 3.5 ﻻ ﻡﻼﺳ');   // 'سلام لا 3.5 (Ahmad)'
```

**Try it in the browser:** [Arabic Text Fixer](https://mygadgets.ink/tools/arabic-text-fixer/) · [إصلاح النص العربي](https://mygadgets.ink/ar/tools/arabic-text-fixer/)

## The problem

Arabic letters change shape depending on their neighbours, and a line reads right to left. Software that lacks a text shaper and the bidirectional algorithm draws each letter in its isolated form, from left to right. Common cases:

- Photoshop, Illustrator or After Effects without the Middle Eastern text engine;
- game engines such as Unity's built-in text;
- canvas, PDF or image libraries that place glyphs one by one, such as pdf-lib or PIL's basic layout;
- LED signs, receipt printers and old embedded displays.

## What it does

- **Joins letters.** Each letter becomes its isolated, initial, medial or final form, using the Unicode Arabic Presentation Forms (U+FB50–U+FEFF). Lam-alef becomes its ligature (لا ﻻ). Persian پ چ ژ ک گ ی are included.
- **Reorders each line for left-to-right drawing.** The Arabic is reversed, brackets are mirrored, and English words and numbers stay in reading order: `(Ahmad) 3.5`.
- **Undoes itself.** `unfix()` turns fixed text back into normal Arabic.

Lines with no Arabic are left as they are.

## Install

```sh
npm install arabic-text-fixer
```

No dependencies. It works in Node.js 14 and later and in browsers. Without a bundler, a `<script>` tag defines `window.arabicTextFixer`.

## API

| Function | Returns |
|---|---|
| `fix(text, { keepMarks })` | Joined forms in left-to-right drawing order. Tashkeel is dropped unless `keepMarks: true`, because many apps place it badly. |
| `unfix(text)` | Normal Arabic again, made with NFKC and the same reordering. |
| `shape(text, { keepMarks })` | Joined forms in reading order, for engines that do lay text out right to left but don't join letters. |

## Know the limits

Fixed text is no longer ordinary Arabic. It can't be searched or spell-checked, and screen readers stumble over it. Keep the original. Use the fixed text only for display, and only where the app really can't handle Arabic. If the app has an Arabic option (in Photoshop: Preferences › Type › Middle Eastern and South Asian), turn that on instead.

The same applies to PDFs. Text written with presentation forms looks right on screen, but copying or searching it in the PDF won't work. We saw this in several editors when we [tested Arabic on 12 online PDF editors](https://mygadgets.ink/ar/blog/arabic-pdf-tools-tested/).

Each line is reversed as a whole, which is correct for one line of Arabic with some English in it. It doesn't wrap text for you: break long text into lines first, then fix each line.

## Licence

MIT. Built for [mygadgets.ink](https://mygadgets.ink), a site of free tools that run in your browser.
