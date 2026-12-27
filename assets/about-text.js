// Formatting of the "Par klubu" text, shared by the server and the admin preview.
// Blank line = new paragraph, **text** = bold. Everything else is shown as typed.
(function (root) {
  const escapeHtml = (text) => text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

  const splitParagraphs = (text) => String(text || '').replace(/\r\n?/g, '\n').split(/\n\s*\n/);

  function toHtml(text) {
    return splitParagraphs(text)
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => `<p>${escapeHtml(part)
        .replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>')
        .replace(/\n/g, '<br>')}</p>`)
      .join('\n');
  }

  // Makes the selection bold, or plain again if it already is. Each selected
  // paragraph gets its own markers, because bold does not span paragraphs.
  function toggleBold(text, start, end) {
    while (start < end && /\s/.test(text[start])) start++;
    while (end > start && /\s/.test(text[end - 1])) end--;
    if (start === end) return null;
    if (text.slice(start - 2, start) === '**' && text.slice(end, end + 2) === '**') { start -= 2; end += 2; }
    const parts = text.slice(start, end).split(/(\n\s*\n)/);
    const isBold = (part) => /^\*\*[^]+\*\*$/.test(part) && !part.slice(2, -2).includes('**');
    const allBold = parts.every((part, i) => i % 2 || isBold(part));
    const changed = parts.map((part, i) => {
      if (i % 2) return part;
      const plain = part.replace(/\*\*/g, '');
      return allBold ? plain : `**${plain}**`;
    }).join('');
    return { text: text.slice(0, start) + changed + text.slice(end), start, end: start + changed.length };
  }

  const api = { toHtml, toggleBold };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.IpponAboutText = api;
})(typeof globalThis === 'object' ? globalThis : this);
