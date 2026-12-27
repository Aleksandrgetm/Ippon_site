// Links to files that were lost when the old site was moved lead to "Not found".
// Hide them from visitors; a link comes back by itself once its file is in uploads/.
function hideDeadUploadLinks(html, fileExists) {
  return String(html || '').replace(/<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>[\s\S]*?<\/a>/gi, (link, _quote, href) => {
    const match = href.trim().match(/^(?:https?:\/\/(?:www\.)?ippon\.lv)?\/(uploads\/[^?#]+)/i);
    if (!match) return link;
    let file = match[1];
    try { file = decodeURIComponent(file); } catch { /* keep the raw path */ }
    return fileExists(file) ? link : '';
  });
}

module.exports = { hideDeadUploadLinks };
