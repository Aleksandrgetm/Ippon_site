// Shared presentation of tables imported from Excel (calendar, ratings).
// Works at display time, so records that are already saved are fixed as well.
(function (root) {
  const pad = (value) => String(value).padStart(2, '0');

  // Brings a cell that contains only a date to DD.MM.YYYY; other text is returned as is.
  function normalizeDate(value) {
    const text = String(value == null ? '' : value).replace(/\u00a0/g, ' ').trim();
    let m = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return `${m[3]}.${m[2]}.${m[1]}`;
    // SheetJS prints Excel date cells as M/D/YY.
    m = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/);
    if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12 && Number(m[2]) >= 1 && Number(m[2]) <= 31) {
      return `${pad(m[2])}.${pad(m[1])}.20${m[3]}`;
    }
    m = text.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$/);
    if (m) return `${pad(m[1])}.${pad(m[2])}.${m[3]}`;
    // Several days within one month: 8-10.01.2027, 12.-14.01.2024.
    m = text.match(/^(\d{1,2})\.?\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\.?$/);
    if (m) return `${pad(m[1])}-${pad(m[2])}.${pad(m[3])}.${m[4]}`;
    return value;
  }

  const cellText = (cell) => cell.textContent.replace(/[\s\u00a0\ufeff]+/g, ' ').trim();

  function normalizeDates(container) {
    container.querySelectorAll('td, th').forEach((cell) => {
      if (cell.querySelector('td, th')) return;
      const before = cellText(cell);
      const after = normalizeDate(before);
      if (after !== before) cell.textContent = after;
    });
  }

  function toHeaderRow(row) {
    Array.from(row.cells).forEach((cell) => {
      if (cell.tagName === 'TH') return;
      const th = document.createElement('th');
      th.innerHTML = cell.innerHTML;
      if (cell.colSpan > 1) th.colSpan = cell.colSpan;
      cell.replaceWith(th);
    });
  }

  // Excel puts the sheet heading in the first cell; let it span the whole table.
  function formatHeading(table) {
    const rows = Array.from(table.rows);
    if (rows.length < 3) return null;
    const cells = Array.from(rows[0].cells);
    const filled = cells.filter((cell) => cellText(cell));
    if (filled.length !== 1 || cells[0] !== filled[0]) return null;
    const width = Math.max(...rows.map((row) => Array.from(row.cells).reduce((sum, cell) => sum + cell.colSpan, 0)));
    if (width < 2) return null;
    cells.slice(1).forEach((cell) => cell.remove());
    cells[0].colSpan = width;
    rows[0].classList.add('tv-heading');
    const labels = Array.from(rows[1].cells).map(cellText).filter(Boolean);
    if (labels.length > 1 && labels.every((label) => !/^\d/.test(label))) toHeaderRow(rows[1]);
    return rows[0];
  }

  // "Vieta | Sportists | Punkti" repeated side by side becomes separate blocks,
  // which sit in columns on a wide screen and follow each other on a phone.
  function splitRepeatedColumns(table) {
    const heading = table.querySelector('tr.tv-heading');
    const rows = Array.from(table.rows).filter((row) => row !== heading);
    if (rows.length < 2) return;
    if (rows.some((row) => Array.from(row.cells).some((cell) => cell.colSpan > 1 || cell.rowSpan > 1))) return;
    const matrix = rows.map((row) => Array.from(row.cells).map(cellText));
    const width = Math.max(...matrix.map((row) => row.length));
    const groups = [];
    let current = null;
    for (let col = 0; col < width; col++) {
      if (matrix.every((row) => !row[col])) { current = null; continue; }
      if (!current) groups.push(current = []);
      current.push(col);
    }
    const labelsOf = (group) => group.map((col) => matrix[0][col] || '');
    const signature = (group) => labelsOf(group).join('|').toLowerCase();
    if (groups.length < 2 || groups[0].length < 2) return;
    if (groups.some((group) => signature(group) !== signature(groups[0]))) return;

    const wrap = document.createElement('div');
    wrap.className = 'tv-rating';
    if (heading) {
      const title = document.createElement('h3');
      title.className = 'tv-rating-title';
      title.textContent = cellText(heading);
      wrap.appendChild(title);
    }
    const columns = document.createElement('div');
    columns.className = 'tv-rating-columns';
    wrap.appendChild(columns);
    groups.forEach((group) => {
      const block = document.createElement('table');
      const head = block.createTHead().insertRow();
      labelsOf(group).forEach((label) => {
        const th = document.createElement('th');
        th.textContent = label;
        head.appendChild(th);
      });
      const body = block.createTBody();
      matrix.slice(1).forEach((row) => {
        const values = group.map((col) => row[col] || '');
        if (!values.some(Boolean)) return;
        const tr = body.insertRow();
        if (/^[123]$/.test(values[0])) tr.className = 'tv-top';
        values.forEach((value) => { tr.insertCell().textContent = value; });
      });
      columns.appendChild(block);
    });
    table.replaceWith(wrap);
  }

  function formatTables(html, options) {
    const container = document.createElement('div');
    container.innerHTML = html;
    if (options && options.dates) normalizeDates(container);
    container.querySelectorAll('table').forEach((table) => {
      if (table.querySelector('table')) return;
      formatHeading(table);
      if (options && options.split) splitRepeatedColumns(table);
    });
    return container.innerHTML;
  }

  const api = { normalizeDate, formatTables };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IpponTableView = api;
})(typeof globalThis === 'object' ? globalThis : this);
