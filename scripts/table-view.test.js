const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeDate } = require('../assets/table-view');

test('calendar dates are shown as DD.MM.YYYY', () => {
  const cases = {
    '1/30/27': '30.01.2027', '3/7/27': '07.03.2027', '12/18/26': '18.12.2026',
    '2024-01-14': '14.01.2024', '5.1.2027': '05.01.2027', '23.12.2026': '23.12.2026',
    '8-10.01.2027': '08-10.01.2027', '3-4.04.2027': '03-04.04.2027', '12.-14.01.2024': '12-14.01.2024'
  };
  for (const [input, expected] of Object.entries(cases)) assert.equal(normalizeDate(input), expected);
});

test('text that is not a plain date is left alone', () => {
  for (const text of ['', '18+', '19/26.06.2027', '12/-14/01/2024', '02.02-04.02.2018', '41-47', '13/40/27', 'Edu-do Cup 2027']) {
    assert.equal(normalizeDate(text), text);
  }
});
