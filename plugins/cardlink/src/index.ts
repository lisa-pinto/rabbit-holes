// Quartz v5 transformer: turns Auto Card Link's ```cardlink blocks into HTML cards.
// Replace the contents of src/index.ts in your plugin folder with this file.
// No extra dependencies: the YAML is parsed line by line (cardlink blocks are flat key: value pairs).

import type { QuartzTransformerPlugin } from "@quartz-community/types"

type Card = Record<string, string>

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string,
  )

const isWebUrl = (s?: string) => !!s && /^https?:\/\//i.test(s)

function parseCardlink(src: string): Card {
  const card: Card = {}
  for (const line of src.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_]+)\s*:\s*(.*)$/)
    if (!match) continue
    let value = match[2].trim()
    const quoted =
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    if (quoted && value.length >= 2) value = value.slice(1, -1)
    card[match[1].toLowerCase()] = value
  }
  return card
}

function renderCard(c: Card): string | null {
  if (!isWebUrl(c.url)) return null

  const url = escapeHtml(c.url)
  const title = escapeHtml(c.title || c.url)
  const host = escapeHtml(c.host || new URL(c.url).hostname)
  const description = c.description
    ? `<span class="cardlink-description">${escapeHtml(c.description)}</span>`
    : ""
  const favicon = isWebUrl(c.favicon)
    ? `<img class="cardlink-favicon" src="${escapeHtml(c.favicon)}" alt="" loading="lazy" />`
    : ""
  // Only web images are shown; local "[[image.png]]" thumbnails are skipped.
  const image = isWebUrl(c.image)
    ? `<span class="cardlink-thumb"><img src="${escapeHtml(c.image)}" alt="" loading="lazy" /></span>`
    : ""

  return (
    `<a class="cardlink" href="${url}" target="_blank" rel="noopener noreferrer">` +
    image +
    `<span class="cardlink-body">` +
    `<span class="cardlink-text">` +
    `<span class="cardlink-title">${title}</span>` +
    description +
    `</span>` +
    `<span class="cardlink-host">${favicon}${host}</span>` +
    `</span>` +
    `</a>`
  )
}

// Walk the Markdown tree and swap each cardlink code block for an HTML node.
function replaceCardlinks(node: any): void {
  if (!Array.isArray(node.children)) return
  node.children = node.children.map((child: any) => {
    if (child.type === "code" && child.lang === "cardlink") {
      const html = renderCard(parseCardlink(child.value ?? ""))
      if (html) return { type: "html", value: html }
      return child // leave invalid blocks as code so the problem is visible
    }
    replaceCardlinks(child)
    return child
  })
}

export const CardLink: QuartzTransformerPlugin = () => ({
  name: "CardLink",
  markdownPlugins() {
    return [() => (tree: any) => replaceCardlinks(tree)]
  },
})

export default CardLink