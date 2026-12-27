const { test } = require('node:test');
const assert = require('node:assert/strict');
const { hideDeadUploadLinks } = require('./dead-links');

const link = (href) => `<a href="${href}" target="_blank">Fails ar rezultātiem<br />\n</a>`;
const exists = (file) => file === 'uploads/ir fails.pdf';

test('only links to missing local uploads are hidden', () => {
  assert.equal(hideDeadUploadLinks(`<p>A</p>${link('http://www.ippon.lv/uploads/nav.pdf')}<p>B</p>`, exists), '<p>A</p><p>B</p>');
  assert.equal(hideDeadUploadLinks(link('/uploads/nav.pdf'), exists), '');
  for (const href of ['http://www.ippon.lv/uploads/ir%20fails.pdf', '/uploads/ir fails.pdf', 'https://example.com/uploads/nav.pdf', '/kontakti.html']) {
    assert.equal(hideDeadUploadLinks(link(href), exists), link(href));
  }
});
