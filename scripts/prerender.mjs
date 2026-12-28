// 构建时静态预渲染：每篇文章生成真实 HTML 页（爬虫可读），并生成 sitemap.xml
// 输出到 public/p/<slug>.html 与 public/sitemap.xml（均 gitignore，构建时生成）
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs'
import { join, basename } from 'node:path'
import { marked } from 'marked'
import { fixMarkdown } from '../src/md-fix.js'

const SITE = 'https://code-chenxi.github.io'
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    if (e.isDirectory()) return e.name === '_templates' ? [] : walk(p)
    return e.name.endsWith('.md') && e.name !== 'README.md' ? [p] : []
  })
}
function parseFrontmatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return { meta: {}, body: raw }
  const meta = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i < 0) continue
    const key = line.slice(0, i).trim()
    let val = line.slice(i + 1).trim()
    if (val.startsWith('[') && val.endsWith(']')) val = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
    else val = val.replace(/^['"]|['"]$/g, '')
    meta[key] = val
  }
  return { meta, body: m[2] }
}

const posts = walk('posts').map((file) => {
  const { meta, body } = parseFrontmatter(readFileSync(file, 'utf8'))
  const slug = meta.slug || basename(file, '.md')
  const title = meta.title || slug
  const displayTitle = title
  return { slug, title, displayTitle, date: meta.date || '', category: meta.category || '', summary: meta.summary || '', body }
}).sort((a, b) => b.date.localeCompare(a.date))

// Content tabs (=== "title" + indented body) flatten for the
// static SEO page: title as a bold line, body dedented, all
// panels visible. Handles top-level, blockquote and list contexts.
function flattenTabs(body) {
  const lines = body.split('\n')
  const out = []
  let i = 0
  const headerRe = /^((?:>\s?)*)(\s*)=== "([^"]+)"\s*$/
  const stripPrefix = (line, prefix) => {
    let rest = line
    for (let q = 0; q < (prefix.match(/>/g) || []).length; q++) {
      const m = rest.match(/^>\s?/)
      if (!m) return null
      rest = rest.slice(m[0].length)
    }
    return rest
  }
  while (i < lines.length) {
    const m = lines[i].match(headerRe)
    if (!m) { out.push(lines[i]); i++; continue }
    const [, prefix, indentStr, title] = m
    const indent = indentStr.length
    out.push(`${prefix}${indentStr}<strong>${esc(title)}</strong>`)
    out.push(prefix.trimEnd())
    i++
    while (i < lines.length) {
      const rest = stripPrefix(lines[i], prefix)
      if (rest === null) break
      if (!rest.trim()) { out.push(prefix.trimEnd()); i++; continue }
      const ind = rest.length - rest.trimStart().length
      if (ind < indent + 4) break
      out.push(prefix + indentStr + rest.slice(indent + 4))
      i++
    }
  }
  return out.join('\n')
}

rmSync('public/p', { recursive: true, force: true })
mkdirSync('public/p', { recursive: true })
for (const post of posts) {
  const url = `${SITE}/p/${post.slug}.html`
  const desc = esc(post.summary || post.body.replace(/[#>*`\-![\]()]/g, '').replace(/\s+/g, ' ').trim().slice(0, 140))
  const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(post.displayTitle)} · 林晨曦的部落阁</title>
<meta name="description" content="${desc}">
<meta name="keywords" content="${esc(post.category)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(post.displayTitle)}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${url}">
<style>body{max-width:780px;margin:0 auto;padding:32px 20px 64px;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif;line-height:1.8;color:#1f2430}h1{line-height:1.35}.meta{color:#7a8194;font-size:14px;margin-bottom:24px}a{color:#5b6cff}pre{background:#f7f7fb;color:#24292e;border:1px solid #ddd8f2;padding:16px;border-radius:12px;overflow:auto}code{font-family:ui-monospace,Menlo,Consolas,monospace}img{max-width:100%}table{border-collapse:collapse}td,th{border:1px solid #d8dce8;padding:6px 10px}blockquote{margin:1em 0;padding:10px 16px;background:#eef0ff;border-left:4px solid #5b6cff;border-radius:8px;color:#4a5164}blockquote.quote-warn{background:#fdecec;border-left:3px solid #dc2626;color:#1f2430}.dfn-tip{position:relative;font-style:normal;cursor:help;text-decoration:underline dotted #5b6cff 1.5px;text-underline-offset:4px}.dfn-tip::after{content:attr(data-tip);position:absolute;left:50%;bottom:calc(100% + 8px);transform:translate(-50%,2px);width:max-content;max-width:min(320px,80vw);white-space:normal;background:#1f2430;color:#fff;font-size:12.5px;line-height:1.55;padding:7px 10px;border-radius:8px;opacity:0;pointer-events:none;transition:opacity .15s ease,transform .15s ease;z-index:30}.dfn-tip:hover::after,.dfn-tip:focus-visible::after{opacity:1;transform:translate(-50%,0)}.back{display:inline-block;margin-bottom:20px}</style>
</head>
<body>
<a class="back" href="${SITE}/#/post/${post.slug}">← 在博客里打开（完整版）</a>
<h1>${esc(post.title)}</h1>
<p class="meta">${esc(post.date)}${post.category ? ' · ' + esc(post.category) : ''} · 林晨曦的部落阁</p>
${marked.parse(flattenTabs(fixMarkdown(post.body.replace(/(\/post-images\/[^\s)]+?)\.png/g, (m, stem) => existsSync(`public${stem}-light.png`) ? `${stem}-light.png` : m))).replace(/^> <div class="(?:termy|screenshot)">\s*$/gm, '>').replace(/^> <\/div>\s*$/gm, '>').replace(/<div class="(?:termy|screenshot)">\s*\n([\s\S]*?)\n\s*<\/div>/g, '$1').replace(/<(dfn|abbr)\s+title="([^"]*)">/g, (_, tag, tip) => `<${tag} class="dfn-tip" tabindex="0" data-tip="${esc(tip)}">`))
  // Same admonition cleanup as the SPA blockquote renderer:
  // 提示：提示 collapses to one label, 注意/警告/危险 get warn tint.
  .replace(/<strong>(提示|注意|警告|危险)：\1<\/strong>/g, '<strong>$1</strong>')
  .replace(/<blockquote>(\s*<p><strong>(?:注意|警告|危险))/g, '<blockquote class="quote-warn">$1')}
<p><a href="${SITE}/">林晨曦的部落阁首页</a></p>
</body>
</html>
`
  writeFileSync(`public/p/${post.slug}.html`, html)
}

// 旧 slug 重定向（2026-12-25 删复习版、去 -detail- 扁平化）：
// stageN-detail-* 与 stageN-brief-* 的预渲染页跳到新 slug，避免外链/搜索引擎收录 404
let redirects = 0
for (const post of posts) {
  const m = post.slug.match(/^(stage\d)-(.+)$/)
  if (!m) continue
  for (const old of [`${m[1]}-detail-${m[2]}`, `${m[1]}-brief-${m[2]}`]) {
    const target = `${SITE}/p/${post.slug}.html`
    writeFileSync(`public/p/${old}.html`, `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${esc(post.title)} · 林晨曦的部落阁</title>
<link rel="canonical" href="${target}">
<meta http-equiv="refresh" content="0; url=${target}">
<script>location.replace('${SITE}/#/post/${post.slug}')</script>
</head>
<body><p>文章已迁移：<a href="${target}">${esc(post.title)}</a></p></body>
</html>
`)
    redirects++
  }
}

const today = new Date().toISOString().slice(0, 10)
const urls = [
  { loc: `${SITE}/`, lastmod: today, priority: '1.0' },
  ...posts.map((p) => ({ loc: `${SITE}/p/${p.slug}.html`, lastmod: p.date || today, priority: '0.8' }))
]
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><priority>${u.priority}</priority></url>`).join('\n')}
</urlset>
`
writeFileSync('public/sitemap.xml', sitemap)
console.log(`prerender: ${posts.length} posts, ${redirects} redirect stubs, sitemap ${urls.length} urls`)
