'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { amountInWords, numberToArabicWords, currencies } = require('..');

// The same cases as the mygadgets.ink tool's own tests.
const CASES = [
  ['11000', 'JOD', 'فقط أحد عشر ألف دينار أردني لا غير'],
  ['25000', 'JOD', 'فقط خمسة وعشرون ألف دينار أردني لا غير'],
  ['11000000', 'JOD', 'فقط أحد عشر مليون دينار أردني لا غير'],
  ['11000', 'LBP', 'فقط أحد عشر ألف ليرة لبنانية لا غير'],
  ['11500', 'JOD', 'فقط أحد عشر ألفًا وخمسمئة دينار أردني لا غير'],

  ['1', 'JOD', 'فقط دينار أردني واحد لا غير'],
  ['2', 'JOD', 'فقط ديناران أردنيان لا غير'],
  ['3', 'JOD', 'فقط ثلاثة دنانير أردنية لا غير'],
  ['10', 'JOD', 'فقط عشرة دنانير أردنية لا غير'],
  ['11', 'JOD', 'فقط أحد عشر دينارًا أردنيًا لا غير'],
  ['12', 'JOD', 'فقط اثنا عشر دينارًا أردنيًا لا غير'],
  ['15', 'JOD', 'فقط خمسة عشر دينارًا أردنيًا لا غير'],
  ['21', 'JOD', 'فقط واحد وعشرون دينارًا أردنيًا لا غير'],
  ['25', 'JOD', 'فقط خمسة وعشرون دينارًا أردنيًا لا غير'],
  ['100', 'JOD', 'فقط مئة دينار أردني لا غير'],
  ['200', 'JOD', 'فقط مئتا دينار أردني لا غير'],
  ['1000', 'JOD', 'فقط ألف دينار أردني لا غير'],
  ['2000', 'JOD', 'فقط ألفا دينار أردني لا غير'],
  ['3000', 'JOD', 'فقط ثلاثة آلاف دينار أردني لا غير'],
  ['1000000', 'JOD', 'فقط مليون دينار أردني لا غير'],
  ['2500000', 'JOD', 'فقط مليونان وخمسمئة ألف دينار أردني لا غير'],
  ['1234567', 'JOD', 'فقط مليون ومئتان وأربعة وثلاثون ألفًا وخمسمئة وسبعة وستون دينارًا أردنيًا لا غير'],
  ['125.5', 'JOD', 'فقط مئة وخمسة وعشرون دينارًا أردنيًا وخمسمئة فلس لا غير'],
  ['0.75', 'JOD', 'فقط سبعمئة وخمسون فلسًا لا غير'],
  ['1.25', 'SAR', 'فقط ريال سعودي واحد وخمس وعشرون هللةً لا غير'],
  ['3.03', 'SAR', 'فقط ثلاثة ريالات سعودية وثلاث هللات لا غير'],
  ['11', 'LBP', 'فقط إحدى عشرة ليرةً لبنانيةً لا غير'],
  ['12', 'LBP', 'فقط اثنتا عشرة ليرةً لبنانيةً لا غير'],
  ['13', 'LBP', 'فقط ثلاث عشرة ليرةً لبنانيةً لا غير'],
  ['21', 'LBP', 'فقط إحدى وعشرون ليرةً لبنانيةً لا غير'],
  ['0.001', 'OMR', 'فقط بيسة واحدة لا غير'],
  ['200000', 'AED', 'فقط مئتا ألف درهم إماراتي لا غير'],
  ['١٬٥٠٠', 'EGP', 'فقط ألف وخمسمئة جنيه مصري لا غير']
];

test('Arabic wording follows the grammar', () => {
  for (const [amount, code, ar] of CASES) assert.equal(amountInWords(amount, code).ar, ar, amount + ' ' + code);
});

test('English wording and the wrap option', () => {
  assert.equal(amountInWords('125.5', 'JOD').en, 'One Hundred Twenty-Five Jordanian Dinars and Five Hundred Fils Only');
  assert.deepEqual(amountInWords('125.5', 'JOD', { wrap: false }), {
    ar: 'مئة وخمسة وعشرون دينارًا أردنيًا وخمسمئة فلس',
    en: 'One Hundred Twenty-Five Jordanian Dinars and Five Hundred Fils'
  });
});

test('numbers and lower-case codes are accepted', () => {
  assert.equal(amountInWords(1.25, 'sar').ar, 'فقط ريال سعودي واحد وخمس وعشرون هللةً لا غير');
  assert.equal(amountInWords('1,250', 'USD').en, 'One Thousand Two Hundred Fifty US Dollars Only');
});

test('bad input throws', () => {
  assert.throws(() => amountInWords('abc', 'JOD'), TypeError);
  assert.throws(() => amountInWords('-5', 'JOD'), TypeError);
  assert.throws(() => amountInWords('1', 'XYZ'), RangeError);
  assert.throws(() => amountInWords('10.125', 'SAR'), /2 decimal places/);
  assert.throws(() => amountInWords(1e-7, 'JOD'), /3 decimal places/);
  assert.throws(() => amountInWords('1000000000000', 'JOD'), RangeError);
});

test('numberToArabicWords counts masculine and feminine nouns', () => {
  assert.equal(numberToArabicWords(0), 'صفر');
  assert.equal(numberToArabicWords(1234), 'ألف ومئتان وأربعة وثلاثون');
  assert.equal(numberToArabicWords(13, { gender: 'f' }), 'ثلاث عشرة');
  assert.equal(numberToArabicWords(21, { gender: 'f' }), 'إحدى وعشرون');
  assert.throws(() => numberToArabicWords(1.5), TypeError);
});

test('currency list', () => {
  assert.equal(currencies.length, 17);
  assert.deepEqual(currencies.find((c) => c.code === 'KWD'), { code: 'KWD', name: 'Kuwaiti dinar', decimals: 3, ar: 'دينار كويتي', arSub: 'فلس' });
});
