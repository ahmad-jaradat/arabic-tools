/*!
 * arabic-text-fixer: make Arabic readable in apps and engines that draw it
 * as separate letters, left to right (old Photoshop and After Effects, game
 * engines, some PDF and image libraries). MIT licence.
 * Live demo: https://mygadgets.ink/tools/arabic-text-fixer/
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.arabicTextFixer = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Apps without Arabic support (older Photoshop, Illustrator and After
  // Effects without the Middle Eastern engine, some video editors and game
  // engines) draw each letter alone and left to right. This turns Arabic into
  // what those apps should draw: every letter replaced by its joined form
  // (Unicode "presentation forms"), and each line reversed, with English
  // words and numbers kept in reading order.

  // letter: [isolated, final, initial, medial]; two forms = joins only to
  // the letter before it (ا د ر و ...).
  var FORMS = {
    'ء': [0xFE80], 'آ': [0xFE81, 0xFE82], 'أ': [0xFE83, 0xFE84], 'ؤ': [0xFE85, 0xFE86], 'إ': [0xFE87, 0xFE88],
    'ئ': [0xFE89, 0xFE8A, 0xFE8B, 0xFE8C], 'ا': [0xFE8D, 0xFE8E], 'ب': [0xFE8F, 0xFE90, 0xFE91, 0xFE92], 'ة': [0xFE93, 0xFE94],
    'ت': [0xFE95, 0xFE96, 0xFE97, 0xFE98], 'ث': [0xFE99, 0xFE9A, 0xFE9B, 0xFE9C], 'ج': [0xFE9D, 0xFE9E, 0xFE9F, 0xFEA0],
    'ح': [0xFEA1, 0xFEA2, 0xFEA3, 0xFEA4], 'خ': [0xFEA5, 0xFEA6, 0xFEA7, 0xFEA8], 'د': [0xFEA9, 0xFEAA], 'ذ': [0xFEAB, 0xFEAC],
    'ر': [0xFEAD, 0xFEAE], 'ز': [0xFEAF, 0xFEB0], 'س': [0xFEB1, 0xFEB2, 0xFEB3, 0xFEB4], 'ش': [0xFEB5, 0xFEB6, 0xFEB7, 0xFEB8],
    'ص': [0xFEB9, 0xFEBA, 0xFEBB, 0xFEBC], 'ض': [0xFEBD, 0xFEBE, 0xFEBF, 0xFEC0], 'ط': [0xFEC1, 0xFEC2, 0xFEC3, 0xFEC4],
    'ظ': [0xFEC5, 0xFEC6, 0xFEC7, 0xFEC8], 'ع': [0xFEC9, 0xFECA, 0xFECB, 0xFECC], 'غ': [0xFECD, 0xFECE, 0xFECF, 0xFED0],
    'ف': [0xFED1, 0xFED2, 0xFED3, 0xFED4], 'ق': [0xFED5, 0xFED6, 0xFED7, 0xFED8], 'ك': [0xFED9, 0xFEDA, 0xFEDB, 0xFEDC],
    'ل': [0xFEDD, 0xFEDE, 0xFEDF, 0xFEE0], 'م': [0xFEE1, 0xFEE2, 0xFEE3, 0xFEE4], 'ن': [0xFEE5, 0xFEE6, 0xFEE7, 0xFEE8],
    'ه': [0xFEE9, 0xFEEA, 0xFEEB, 0xFEEC], 'و': [0xFEED, 0xFEEE], 'ى': [0xFEEF, 0xFEF0], 'ي': [0xFEF1, 0xFEF2, 0xFEF3, 0xFEF4],
    // Persian letters common in names
    'پ': [0xFB56, 0xFB57, 0xFB58, 0xFB59], 'چ': [0xFB7A, 0xFB7B, 0xFB7C, 0xFB7D], 'ژ': [0xFB8A, 0xFB8B],
    'ک': [0xFB8E, 0xFB8F, 0xFB90, 0xFB91], 'گ': [0xFB92, 0xFB93, 0xFB94, 0xFB95], 'ی': [0xFBFC, 0xFBFD, 0xFBFE, 0xFBFF]
  };
  // lam + alef -> one ligature: [isolated, final]
  var LAM_ALEF = { 'آ': [0xFEF5, 0xFEF6], 'أ': [0xFEF7, 0xFEF8], 'إ': [0xFEF9, 0xFEFA], 'ا': [0xFEFB, 0xFEFC] };
  var TATWEEL = 'ـ';
  var MARK = /[ً-ٰٟؐ-ؚۖ-ۭ]/;
  var ARABIC = /[؀-ۿﭐ-﷿ﹰ-﻿]/;
  var MIRROR = { '(': ')', ')': '(', '[': ']', ']': '[', '{': '}', '}': '{', '<': '>', '>': '<', '«': '»', '»': '«' };

  function joinsForward(ch) { return ch === TATWEEL || (FORMS[ch] && FORMS[ch].length === 4); }
  function joins(ch) { return ch === TATWEEL || (FORMS[ch] && FORMS[ch].length > 1); }

  // One line, logical order -> clusters [{ base, marks }] with joined forms.
  function shapeLine(line, keepMarks) {
    var cl = [];
    Array.from(line).forEach(function (ch) {
      if (MARK.test(ch)) { if (keepMarks && cl.length) cl[cl.length - 1].marks += ch; return; }
      cl.push({ base: ch, marks: '' });
    });
    var out = [];
    for (var i = 0; i < cl.length; i++) {
      var ch = cl[i].base, prev = i > 0 ? cl[i - 1].base : null, next = i + 1 < cl.length ? cl[i + 1].base : null;
      var prevJoins = !!prev && joinsForward(prev) && joins(ch);
      if (ch === 'ل' && next && LAM_ALEF[next]) {
        out.push({ base: String.fromCharCode(LAM_ALEF[next][prevJoins ? 1 : 0]), marks: cl[i].marks + cl[i + 1].marks });
        i++;
        continue;
      }
      var f = FORMS[ch];
      if (!f) { out.push(cl[i]); continue; }
      var nextJoins = !!next && joinsForward(ch) && joins(next);
      var form = f.length === 1 ? 0 : prevJoins && nextJoins ? 3 : prevJoins ? 1 : nextJoins ? 2 : 0;
      if (f.length === 2) form = prevJoins ? 1 : 0;
      out.push({ base: String.fromCharCode(f[form]), marks: cl[i].marks });
    }
    return out;
  }

  // Left-to-right drawing order: reverse the clusters and mirror brackets,
  // then put each run of Latin letters and digits (with the spaces and
  // punctuation inside it, as in "3.5 kg" or "e-mail") back in reading order.
  var LTR = /[A-Za-z0-9\u0660-\u0669]/, INSIDE = /[ .,:\-\/@_+%]/;
  function visualOrder(clusters) {
    var rev = clusters.slice().reverse().map(function (c) {
      return { base: MIRROR[c.base] || c.base, marks: c.marks };
    });
    var out = [];
    for (var i = 0; i < rev.length; i++) {
      if (!LTR.test(rev[i].base)) { out.push(rev[i]); continue; }
      var j = i;
      while (j + 1 < rev.length && (LTR.test(rev[j + 1].base) || INSIDE.test(rev[j + 1].base))) j++;
      while (!LTR.test(rev[j].base)) j--;                 // trailing spaces stay outside the run
      rev.slice(i, j + 1).reverse().forEach(function (c) { out.push({ base: MIRROR[c.base] || c.base, marks: c.marks }); });
      i = j;
    }
    return out;
  }

  function join(clusters) { return clusters.map(function (c) { return c.base + c.marks; }).join(''); }

  function fix(text, keepMarks) {
    return text.split('\n').map(function (line) {
      return ARABIC.test(line) ? join(visualOrder(shapeLine(line, keepMarks))) : line;
    }).join('\n');
  }

  // Back to normal Arabic: presentation forms to letters (NFKC does exactly
  // that), then the same reordering, which undoes itself.
  function unfix(text) {
    return text.split('\n').map(function (line) {
      if (!ARABIC.test(line)) return line;
      var clusters = [];
      Array.from(line).forEach(function (ch) {
        if (MARK.test(ch) && clusters.length) { clusters[clusters.length - 1].marks += ch; return; }
        // A lam-alef ligature stands for two letters; in drawing order they
        // come alef first, so they go in reversed, ready for the reversal.
        Array.from(ch.normalize('NFKC')).reverse().forEach(function (c) { clusters.push({ base: c, marks: '' }); });
      });
      return join(visualOrder(clusters));
    }).join('\n');
  }

  function marksOption(options) { return !!(options && options.keepMarks); }

  /**
   * Joined letters only, still in logical (reading) order: for engines that
   * lay text out right to left but do not join letters.
   */
  function shape(text, options) {
    return String(text).split('\n').map(function (line) {
      return ARABIC.test(line) ? join(shapeLine(line, marksOption(options))) : line;
    }).join('\n');
  }

  return {
    /** Joined letters in left-to-right drawing order. options.keepMarks keeps tashkeel. */
    fix: function (text, options) { return fix(String(text), marksOption(options)); },
    /** Undo fix(): back to normal, searchable Arabic. */
    unfix: function (text) { return unfix(String(text)); },
    shape: shape
  };
}));
