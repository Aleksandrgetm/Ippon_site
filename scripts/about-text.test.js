const { test } = require('node:test');
const assert = require('node:assert/strict');
const { toHtml, toggleBold } = require('../assets/about-text');

test('paragraphs and bold are rendered, HTML is escaped', () => {
  assert.equal(toHtml('A **b c** d\n\n**E**\nf'), '<p>A <strong>b c</strong> d</p>\n<p><strong>E</strong><br>f</p>');
  assert.equal(toHtml('**<b>x</b>** & $1'), '<p><strong>&lt;b&gt;x&lt;/b&gt;</strong> &amp; $1</p>');
  assert.equal(toHtml('savu *personīgo maksimumu! ** 2'), '<p>savu *personīgo maksimumu! ** 2</p>');
});

test('bold toggles for a word and for several paragraphs', () => {
  assert.deepEqual(toggleBold('ab cd ef', 3, 6), { text: 'ab **cd** ef', start: 3, end: 9 });
  assert.equal(toggleBold('ab **cd** ef', 3, 9).text, 'ab cd ef');
  assert.equal(toggleBold('ab **cd** ef', 5, 7).text, 'ab cd ef');
  assert.equal(toggleBold('one\n\ntwo', 0, 8).text, '**one**\n\n**two**');
  assert.equal(toggleBold('**one**\n\n**two**', 0, 16).text, 'one\n\ntwo');
  assert.equal(toggleBold('a **b** c', 0, 9).text, '**a b c**');
  assert.equal(toggleBold('abc', 1, 1), null);
});
