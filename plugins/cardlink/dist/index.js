import { createRequire } from 'module';

createRequire(import.meta.url);

// src/index.ts
var escapeHtml = (s) => s.replace(
  /[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
);
var isWebUrl = (s) => !!s && /^https?:\/\//i.test(s);
function parseCardlink(src) {
  const card = {};
  for (const line of src.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_]+)\s*:\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    const quoted = value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'");
    if (quoted && value.length >= 2) value = value.slice(1, -1);
    card[match[1].toLowerCase()] = value;
  }
  return card;
}
function renderCard(c) {
  if (!isWebUrl(c.url)) return null;
  const url = escapeHtml(c.url);
  const title = escapeHtml(c.title || c.url);
  const host = escapeHtml(c.host || new URL(c.url).hostname);
  const description = c.description ? `<span class="cardlink-description">${escapeHtml(c.description)}</span>` : "";
  const favicon = isWebUrl(c.favicon) ? `<img class="cardlink-favicon" src="${escapeHtml(c.favicon)}" alt="" loading="lazy" />` : "";
  const image = isWebUrl(c.image) ? `<span class="cardlink-thumb"><img src="${escapeHtml(c.image)}" alt="" loading="lazy" /></span>` : "";
  return `<a class="cardlink" href="${url}" target="_blank" rel="noopener noreferrer">` + image + `<span class="cardlink-body"><span class="cardlink-text"><span class="cardlink-title">${title}</span>` + description + `</span><span class="cardlink-host">${favicon}${host}</span></span></a>`;
}
function replaceCardlinks(node) {
  if (!Array.isArray(node.children)) return;
  node.children = node.children.map((child) => {
    if (child.type === "code" && child.lang === "cardlink") {
      const html = renderCard(parseCardlink(child.value ?? ""));
      if (html) return { type: "html", value: html };
      return child;
    }
    replaceCardlinks(child);
    return child;
  });
}
var CardLink = () => ({
  name: "CardLink",
  markdownPlugins() {
    return [() => (tree) => replaceCardlinks(tree)];
  }
});
var src_default = CardLink;

export { CardLink, src_default as default };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map