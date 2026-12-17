import { createRequire } from 'module';

createRequire(import.meta.url);

// src/components/index.ts
var escapeHtml = (s) => s.replace(
  /[&<>"']/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
);
var isWebUrl = (s) => !!s && /^https?:\/\//i.test(s);
function parseCardlink(src) {
  const card = {};
  for (const line of src.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_]+)\s*:\s*(.*)$/);
    const key = match?.[1];
    const raw = match?.[2];
    if (key === void 0 || raw === void 0) continue;
    let value = raw.trim();
    const quoted = value.startsWith('"') && value.endsWith('"') || value.startsWith("'") && value.endsWith("'");
    if (quoted && value.length >= 2) value = value.slice(1, -1);
    card[key.toLowerCase()] = value;
  }
  return card;
}
function hostnameOf(url) {
  const m = url.match(/^https?:\/\/([^/?#]+)/i);
  return m?.[1] ?? url;
}
function renderCard(c) {
  const rawUrl = c.url;
  if (!isWebUrl(rawUrl)) return null;
  const url = escapeHtml(rawUrl);
  const title = escapeHtml(c.title || rawUrl);
  const host = escapeHtml(c.host || hostnameOf(rawUrl));
  const description = c.description ? `<span class="cardlink-description">${escapeHtml(c.description)}</span>` : "";
  const faviconUrl = c.favicon;
  const favicon = isWebUrl(faviconUrl) ? `<img class="cardlink-favicon" src="${escapeHtml(faviconUrl)}" alt="" loading="lazy" />` : "";
  const imageUrl = c.image;
  const image = isWebUrl(imageUrl) ? `<span class="cardlink-thumb"><img src="${escapeHtml(imageUrl)}" alt="" loading="lazy" /></span>` : "";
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
var components_default = CardLink;

export { CardLink, components_default as default };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map