# arabic-amount-in-words

Write a money amount in Arabic and English words, the way it goes on a cheque or an invoice (تفقيط المبالغ).

```js
const { amountInWords } = require('arabic-amount-in-words');

amountInWords('125.5', 'JOD');
// {
//   ar: 'فقط مئة وخمسة وعشرون دينارًا أردنيًا وخمسمئة فلس لا غير',
//   en: 'One Hundred Twenty-Five Jordanian Dinars and Five Hundred Fils Only'
// }
```

**Try it in the browser:** [Amount in Words](https://mygadgets.ink/tools/amount-in-words/) · [التفقيط](https://mygadgets.ink/ar/tools/amount-in-words/)

## What it gets right

Spelling out the number is the easy part. The hard part is the currency name that follows it, whose form depends on the number. This package follows the rules a cheque has to follow:

| Rule | Example |
|---|---|
| 1 and 2 agree with the noun; 3–10 take the opposite gender | ثلاثة دنانير · ثلاث ليرات |
| The noun is plural after 3–10 and singular with tanween after 11–99 | عشرة دنانير · أحد عشر دينارًا |
| The adjective follows the noun's form | ديناران أردنيان · دينارًا أردنيًا |
| A dual drops its ن before the noun | مئتا دينار · ألفا درهم |
| Feminine currencies and subunits | إحدى عشرة ليرةً · خمس وعشرون هللةً |
| The right subunit and number of decimals per country | 3 for the dinars of Jordan, Kuwait, Bahrain, Iraq, Tunisia and Libya, and the Omani rial |
| Arabic-Indic digits in the input | `'١٬٥٠٠'` |

The result is in the nominative case (مرفوع), the form written on cheques.

## Install

```sh
npm install arabic-amount-in-words
```

No dependencies. It works in Node.js 14 and later and in browsers. Without a bundler, a `<script>` tag defines `window.arabicAmountInWords`.

## API

### `amountInWords(amount, currency, options?)`

- `amount`: a string or a number. Commas, spaces and Arabic-Indic digits (`١٢٣٫٤٥`) are accepted.
- `currency`: one of the codes below, in any case.
- `options.wrap`: `true` by default. Adds «فقط … لا غير» and "… Only". Pass `false` to leave them out.

Returns `{ ar, en }`.

It throws a `TypeError` when the text isn't an amount, and a `RangeError` for an unknown currency, too many decimal places for that currency, or 10^12 and over.

### `numberToArabicWords(n, options?)`

A whole number on its own, with no currency: `numberToArabicWords(1234)` returns `'ألف ومئتان وأربعة وثلاثون'`. Pass `{ gender: 'f' }` when the noun being counted is feminine: `numberToArabicWords(13, { gender: 'f' })` returns `'ثلاث عشرة'`.

### `currencies`

The supported currencies, as `{ code, name, decimals, ar, arSub }`:

JOD, SAR, AED, KWD, QAR, BHD, OMR, EGP, IQD, LBP, SYP, MAD, DZD, TND, LYD, USD, EUR.

## Check before you sign

The wording follows standard Arabic grammar. Banks and accounting systems sometimes have house rules of their own, so check them for anything legally binding.

## Licence

MIT. Built for [mygadgets.ink](https://mygadgets.ink), a site of free tools that run in your browser.
