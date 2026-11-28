'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { fix, unfix, shape } = require('..');

test('joins letters, reverses the line, keeps English and numbers in order', () => {
  // The same case as the mygadgets.ink tool's own test.
  assert.equal(fix('سلام لا 3.5 (Ahmad)'), '(Ahmad) 3.5 ﻻ ﻡﻼﺳ');
});

test('unfix undoes fix', () => {
  for (const s of ['سلام لا 3.5 (Ahmad)', 'مرحبا بالعالم', 'السعر 25 دينار (شامل)', 'سطر أول\nسطر ثانٍ', 'لأن الإمارات آمنة']) {
    assert.equal(unfix(fix(s)), s.normalize('NFC').replace(/[ً-ْ]/g, ''));
  }
});

test('the four letter forms and lam-alef', () => {
  // ب initial, medial, final; ا final only; لا isolated ligature.
  assert.equal(shape('ببب'), 'ﺑﺒﺐ');
  assert.equal(shape('با'), 'ﺑﺎ');
  assert.equal(shape('لا'), 'ﻻ');
  assert.equal(shape('هلا'), 'ﻫﻼ');
});

test('tashkeel is dropped unless asked for', () => {
  assert.equal(fix('مُحَمَّد'), fix('محمد'));
  assert.match(fix('مُحَمَّد', { keepMarks: true }), /ُ/);
});

test('lines without Arabic are left alone', () => {
  assert.equal(fix('Hello (world)\nسلام'), 'Hello (world)\nﻡﻼﺳ');
});
