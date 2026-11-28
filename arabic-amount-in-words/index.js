/*!
 * arabic-amount-in-words: write a money amount in Arabic and English words,
 * as on cheques and invoices (تفقيط المبالغ). MIT licence.
 * Live demo: https://mygadgets.ink/ar/tools/amount-in-words/
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.arabicAmountInWords = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // ---------- currencies ----------
  // Arabic noun forms: sg (singular, also after 100, 1000...), du (dual), pl
  // (plural, after 3-10), acc (singular with tanween, after 11-99); g is the
  // noun's gender, which the numbers 1-2 follow and 3-10 reverse. adj is the
  // nationality adjective in the same four forms (plural of things takes the
  // feminine singular). sub is the smaller unit and how many make one.
  function noun(sg, du, pl, acc, g) { return { sg: sg, du: du, pl: pl, acc: acc, g: g }; }
  function adj(sg, du, pl, acc) { return { sg: sg, du: du, pl: pl, acc: acc }; }
  var DINAR = noun('دينار', 'ديناران', 'دنانير', 'دينارًا', 'm');
  var RIYAL = noun('ريال', 'ريالان', 'ريالات', 'ريالًا', 'm');
  var DIRHAM = noun('درهم', 'درهمان', 'دراهم', 'درهمًا', 'm');
  var POUND = noun('جنيه', 'جنيهان', 'جنيهات', 'جنيهًا', 'm');
  var LIRA = noun('ليرة', 'ليرتان', 'ليرات', 'ليرةً', 'f');
  var FILS = noun('فلس', 'فلسان', 'فلوس', 'فلسًا', 'm');
  var HALALA = noun('هللة', 'هللتان', 'هللات', 'هللةً', 'f');
  var BAISA = noun('بيسة', 'بيستان', 'بيسات', 'بيسةً', 'f');
  var QIRSH = noun('قرش', 'قرشان', 'قروش', 'قرشًا', 'm');
  var CENTIME = noun('سنتيم', 'سنتيمان', 'سنتيمات', 'سنتيمًا', 'm');
  var MILLIME = noun('مليم', 'مليمان', 'مليمات', 'مليمًا', 'm');
  var CENT = noun('سنت', 'سنتان', 'سنتات', 'سنتًا', 'm');

  // en: [singular, plural] of the unit and the subunit.
  var CURRENCIES = [
    { code: 'JOD', label: 'Jordanian dinar', main: DINAR, adj: adj('أردني', 'أردنيان', 'أردنية', 'أردنيًا'), sub: FILS, subs: 1000, en: ['Jordanian Dinar', 'Jordanian Dinars'], enSub: ['Fils', 'Fils'] },
    { code: 'SAR', label: 'Saudi riyal', main: RIYAL, adj: adj('سعودي', 'سعوديان', 'سعودية', 'سعوديًا'), sub: HALALA, subs: 100, en: ['Saudi Riyal', 'Saudi Riyals'], enSub: ['Halala', 'Halalas'] },
    { code: 'AED', label: 'UAE dirham', main: DIRHAM, adj: adj('إماراتي', 'إماراتيان', 'إماراتية', 'إماراتيًا'), sub: FILS, subs: 100, en: ['UAE Dirham', 'UAE Dirhams'], enSub: ['Fils', 'Fils'] },
    { code: 'KWD', label: 'Kuwaiti dinar', main: DINAR, adj: adj('كويتي', 'كويتيان', 'كويتية', 'كويتيًا'), sub: FILS, subs: 1000, en: ['Kuwaiti Dinar', 'Kuwaiti Dinars'], enSub: ['Fils', 'Fils'] },
    { code: 'QAR', label: 'Qatari riyal', main: RIYAL, adj: adj('قطري', 'قطريان', 'قطرية', 'قطريًا'), sub: DIRHAM, subs: 100, en: ['Qatari Riyal', 'Qatari Riyals'], enSub: ['Dirham', 'Dirhams'] },
    { code: 'BHD', label: 'Bahraini dinar', main: DINAR, adj: adj('بحريني', 'بحرينيان', 'بحرينية', 'بحرينيًا'), sub: FILS, subs: 1000, en: ['Bahraini Dinar', 'Bahraini Dinars'], enSub: ['Fils', 'Fils'] },
    { code: 'OMR', label: 'Omani rial', main: RIYAL, adj: adj('عماني', 'عمانيان', 'عمانية', 'عمانيًا'), sub: BAISA, subs: 1000, en: ['Omani Rial', 'Omani Rials'], enSub: ['Baisa', 'Baisa'] },
    { code: 'EGP', label: 'Egyptian pound', main: POUND, adj: adj('مصري', 'مصريان', 'مصرية', 'مصريًا'), sub: QIRSH, subs: 100, en: ['Egyptian Pound', 'Egyptian Pounds'], enSub: ['Piastre', 'Piastres'] },
    { code: 'IQD', label: 'Iraqi dinar', main: DINAR, adj: adj('عراقي', 'عراقيان', 'عراقية', 'عراقيًا'), sub: FILS, subs: 1000, en: ['Iraqi Dinar', 'Iraqi Dinars'], enSub: ['Fils', 'Fils'] },
    { code: 'LBP', label: 'Lebanese pound', main: LIRA, adj: adj('لبنانية', 'لبنانيتان', 'لبنانية', 'لبنانيةً'), sub: QIRSH, subs: 100, en: ['Lebanese Pound', 'Lebanese Pounds'], enSub: ['Piastre', 'Piastres'] },
    { code: 'SYP', label: 'Syrian pound', main: LIRA, adj: adj('سورية', 'سوريتان', 'سورية', 'سوريةً'), sub: QIRSH, subs: 100, en: ['Syrian Pound', 'Syrian Pounds'], enSub: ['Piastre', 'Piastres'] },
    { code: 'MAD', label: 'Moroccan dirham', main: DIRHAM, adj: adj('مغربي', 'مغربيان', 'مغربية', 'مغربيًا'), sub: CENTIME, subs: 100, en: ['Moroccan Dirham', 'Moroccan Dirhams'], enSub: ['Centime', 'Centimes'] },
    { code: 'DZD', label: 'Algerian dinar', main: DINAR, adj: adj('جزائري', 'جزائريان', 'جزائرية', 'جزائريًا'), sub: CENTIME, subs: 100, en: ['Algerian Dinar', 'Algerian Dinars'], enSub: ['Centime', 'Centimes'] },
    { code: 'TND', label: 'Tunisian dinar', main: DINAR, adj: adj('تونسي', 'تونسيان', 'تونسية', 'تونسيًا'), sub: MILLIME, subs: 1000, en: ['Tunisian Dinar', 'Tunisian Dinars'], enSub: ['Millime', 'Millimes'] },
    { code: 'LYD', label: 'Libyan dinar', main: DINAR, adj: adj('ليبي', 'ليبيان', 'ليبية', 'ليبيًا'), sub: DIRHAM, subs: 1000, en: ['Libyan Dinar', 'Libyan Dinars'], enSub: ['Dirham', 'Dirhams'] },
    { code: 'USD', label: 'US dollar', main: noun('دولار', 'دولاران', 'دولارات', 'دولارًا', 'm'), adj: adj('أمريكي', 'أمريكيان', 'أمريكية', 'أمريكيًا'), sub: CENT, subs: 100, en: ['US Dollar', 'US Dollars'], enSub: ['Cent', 'Cents'] },
    { code: 'EUR', label: 'Euro', main: noun('يورو', 'يورو', 'يورو', 'يورو', 'm'), adj: null, sub: CENT, subs: 100, en: ['Euro', 'Euros'], enSub: ['Cent', 'Cents'] }
  ];

  // ---------- Arabic numbers (nominative, the form used on cheques) ----------
  // The forms used with a masculine noun (ثلاثة دنانير) and with a feminine
  // one (ثلاث ليرات): 1-2 agree with the noun, 3-10 look the other way round,
  // and both lists already hold the right form for their noun.
  var WITH_M = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  var WITH_F = ['', 'واحدة', 'اثنتان', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثماني', 'تسع', 'عشر'];
  var TENS = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var HUNDREDS = ['', 'مئة', 'مئتان', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة'];

  // 1-99 counting a noun of gender g.
  function under100(n, g) {
    var ones = g === 'f' ? WITH_F : WITH_M;
    if (n <= 10) return ones[n];
    if (n === 11) return g === 'f' ? 'إحدى عشرة' : 'أحد عشر';
    if (n === 12) return g === 'f' ? 'اثنتا عشرة' : 'اثنا عشر';
    if (n < 20) return ones[n - 10] + (g === 'f' ? ' عشرة' : ' عشر');
    var u = n % 10, t = TENS[Math.floor(n / 10)];
    if (!u) return t;
    return (u === 1 ? (g === 'f' ? 'إحدى' : 'واحد') : ones[u]) + ' و' + t;
  }

  function under1000(n, g) {
    var h = Math.floor(n / 100), r = n % 100, parts = [];
    if (h) parts.push(HUNDREDS[h]);
    if (r) parts.push(under100(r, g));
    return parts.join(' و');
  }

  // The form a counted noun (or ألف, مليون) takes after the number n.
  function formFor(n) {
    if (n === 1) return 'one';
    if (n === 2) return 'two';
    var r = n % 100;
    if (r >= 3 && r <= 10) return 'pl';
    if (r >= 11) return 'acc';
    return 'sg';                 // 100, 200, 1000, ... and 101, 102 (after the hundreds)
  }

  // A dual just before its noun loses its ن: مئتا دينار، ألفا دينار.
  function construct(words) {
    return words.replace(/(مئتان|ألفان|مليونان|ملياران)$/, function (w) { return w.slice(0, -1); })
      .replace(/(ألف|مليون|مليار)ًا$/, '$1');   // 11000: «أحد عشر ألف دينار», not «ألفًا دينار»
  }

  var SCALES = [
    { value: 1e9, forms: { sg: 'مليار', du: 'ملياران', pl: 'مليارات', acc: 'مليارًا' } },
    { value: 1e6, forms: { sg: 'مليون', du: 'مليونان', pl: 'ملايين', acc: 'مليونًا' } },
    { value: 1e3, forms: { sg: 'ألف', du: 'ألفان', pl: 'آلاف', acc: 'ألفًا' } }
  ];

  // Words for n (an integer, 0 < n < 10^12) counting a noun of gender g.
  function numberWords(n, g) {
    var parts = [], rest = n;
    SCALES.forEach(function (s) {
      var t = Math.floor(rest / s.value);
      rest %= s.value;
      if (!t) return;
      var f = formFor(t);
      if (f === 'one') parts.push(s.forms.sg);
      else if (f === 'two') parts.push(s.forms.du);
      else if (f === 'sg') parts.push(construct(under1000(t, 'm')) + ' ' + s.forms.sg);
      else parts.push(under1000(t, 'm') + ' ' + s.forms[f]);
    });
    if (rest) parts.push(under1000(rest, g));
    return parts.join(' و');
  }

  // "125 dinars" in Arabic: the number, then the noun (and adjective) in the
  // form the number calls for.
  function countArabic(n, nn, a) {
    var f = formFor(n), adjOf = function (k) { return a ? ' ' + a[k] : ''; };
    if (f === 'one') return nn.sg + adjOf('sg') + ' ' + (nn.g === 'f' ? 'واحدة' : 'واحد');
    if (f === 'two') return nn.du + adjOf('du');
    var words = numberWords(n, nn.g);
    if (f === 'sg') return construct(words) + ' ' + nn.sg + adjOf('sg');
    return words + ' ' + nn[f] + adjOf(f);
  }

  // ---------- English ----------
  var EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  var EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  function enUnder1000(n) {
    var h = Math.floor(n / 100), r = n % 100, out = [];
    if (h) out.push(EN_ONES[h] + ' Hundred');
    if (r) out.push(r < 20 ? EN_ONES[r] : EN_TENS[Math.floor(r / 10)] + (r % 10 ? '-' + EN_ONES[r % 10] : ''));
    return out.join(' ');
  }
  function englishWords(n) {
    var out = [], rest = n;
    [[1e9, 'Billion'], [1e6, 'Million'], [1e3, 'Thousand']].forEach(function (s) {
      var t = Math.floor(rest / s[0]);
      rest %= s[0];
      if (t) out.push(enUnder1000(t) + ' ' + s[1]);
    });
    if (rest) out.push(enUnder1000(rest));
    return out.join(' ');
  }

  // ---------- the whole amount ----------
  var DIGITS = { '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9', '٫': '.', '٬': ',' };

  // "1,234.5" or "١٬٢٣٤٫٥" -> { units, subs } for currency c, or null.
  function parseAmount(text, c) {
    var s = String(text).replace(/[٠-٩٫٬]/g, function (d) { return DIGITS[d]; }).replace(/[\s,]/g, '');
    if (!/^\d+(\.\d+)?$/.test(s)) return null;
    var places = String(c.subs).length - 1;
    var parts = s.split('.');
    var frac = (parts[1] || '');
    if (frac.length > places) return { tooManyDecimals: true, places: places };
    var units = parseInt(parts[0], 10);
    var subs = parseInt((frac + '000').slice(0, places), 10) || 0;
    if (units >= 1e12) return { tooLarge: true };
    return { units: units, subs: subs };
  }

  function arabic(amount, c, wrap) {
    var parts = [];
    if (amount.units) parts.push(countArabic(amount.units, c.main, c.adj));
    if (amount.subs) parts.push(countArabic(amount.subs, c.sub, null));
    var body = parts.length ? parts.join(' و') : 'صفر ' + c.main.sg + (c.adj ? ' ' + c.adj.sg : '');
    return wrap ? 'فقط ' + body + ' لا غير' : body;
  }

  function english(amount, c, wrap) {
    var parts = [];
    if (amount.units) parts.push(englishWords(amount.units) + ' ' + c.en[amount.units === 1 ? 0 : 1]);
    if (amount.subs) parts.push(englishWords(amount.subs) + ' ' + c.enSub[amount.subs === 1 ? 0 : 1]);
    var body = parts.length ? parts.join(' and ') : 'Zero ' + c.en[1];
    return wrap ? body + ' Only' : body;
  }

  function findCurrency(code) {
    var c = CURRENCIES.filter(function (x) { return x.code === String(code).toUpperCase(); })[0];
    if (!c) throw new RangeError('Unknown currency "' + code + '". Supported: ' + CURRENCIES.map(function (x) { return x.code; }).join(', '));
    return c;
  }

  /**
   * amountInWords('125.5', 'JOD') ->
   *   { ar: 'فقط مئة وخمسة وعشرون دينارًا أردنيًا وخمسمئة فلس لا غير',
   *     en: 'One Hundred Twenty-Five Jordanian Dinars and Five Hundred Fils Only' }
   * amount: a string or number; Arabic-Indic digits (١٬٢٥٠٫٥) and commas are fine.
   * options.wrap (default true): add «فقط … لا غير» and "… Only".
   * Throws TypeError for text that is not an amount, RangeError for an
   * unknown currency, too many decimal places or 10^12 and over.
   */
  function amountInWords(amount, currency, options) {
    var c = findCurrency(currency);
    var a = parseAmount(typeof amount === 'number' ? numberText(amount) : amount, c);
    if (!a) throw new TypeError('Not an amount: "' + amount + '"');
    if (a.tooLarge) throw new RangeError('Amounts up to 999,999,999,999 only');
    if (a.tooManyDecimals) throw new RangeError(c.code + ' has ' + a.places + ' decimal places');
    var wrap = !options || options.wrap !== false;
    return { ar: arabic(a, c, wrap), en: english(a, c, wrap) };
  }

  // 1e-7 -> "0.0000001", not "1e-7" (which would not parse).
  function numberText(n) {
    var s = String(n);
    if (/e/i.test(s) && isFinite(n) && n >= 0 && n < 1) s = n.toFixed(20).replace(/0+$/, '');
    return s;
  }

  /**
   * numberToArabicWords(1234) -> 'ألف ومئتان وأربعة وثلاثون'
   * options.gender: 'm' (default) or 'f', the gender of the noun being counted
   * (numberToArabicWords(13, { gender: 'f' }) -> 'ثلاث عشرة').
   */
  function numberToArabicWords(n, options) {
    if (typeof n !== 'number' || !isFinite(n) || Math.floor(n) !== n || n < 0) throw new TypeError('Expected a whole number of 0 or more, got ' + n);
    if (n >= 1e12) throw new RangeError('Numbers up to 999,999,999,999 only');
    if (n === 0) return 'صفر';
    return numberWords(n, options && options.gender === 'f' ? 'f' : 'm');
  }

  var currencies = CURRENCIES.map(function (c) {
    return { code: c.code, name: c.label, decimals: String(c.subs).length - 1, ar: c.main.sg + (c.adj ? ' ' + c.adj.sg : ''), arSub: c.sub.sg };
  });

  return { amountInWords: amountInWords, numberToArabicWords: numberToArabicWords, currencies: currencies };
}));
