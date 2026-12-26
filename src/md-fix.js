// Shared markdown fixes for the SPA renderer (src/posts.js) and the
// static prerender (scripts/prerender.mjs), so both render the same.
//
// 1. Official "//// tab | Title ... ////" blocks become Material
//    content tabs (=== "Title" + indented body), which extractTabs
//    (SPA) and flattenTabs (prerender) already understand.
// 2. Heading attribute anchors ("## Title { #anchor }") are stripped
//    instead of leaking into the rendered heading / TOC.
// 3. **bold** pairs become <strong>...</strong>. marked follows
//    CommonMark flanking rules, so bold next to CJK punctuation or
//    quotes (e.g. **「依赖注入」**指的是, **`scope`**表单) does not
//    render, or pairs across the sentence. Converting the pair to
//    HTML first keeps the inner markdown (code, links, emphasis)
//    parseable by marked. Code fences, inline code and hand-written
//    annotation diagrams are left untouched, and delimiter runs of
//    three stars (***重新启动***, *表模型***创建表**,
//    **很多*路径操作***) are left for marked, which already
//    renders those correctly.

export function convertSlashTabs(body, stats) {
  const lines = body.split('\n')
  const out = []
  let i = 0
  while (i < lines.length) {
    const m = lines[i].match(/^(\s*)\/\/\/\/ tab \| (.+?)\s*$/)
    if (!m) { out.push(lines[i]); i++; continue }
    const indent = m[1]
    const title = m[2].replace(/`/g, '').replace(/"/g, "'").trim()
    i++
    const tabBody = []
    while (i < lines.length && !/^\s*\/\/\/\/\s*$/.test(lines[i])) {
      tabBody.push(lines[i]); i++
    }
    i++ // closing ////
    while (tabBody.length && !tabBody[0].trim()) tabBody.shift()
    while (tabBody.length && !tabBody[tabBody.length - 1].trim()) tabBody.pop()
    if (stats) stats.slashTabs = (stats.slashTabs || 0) + 1
    out.push(`${indent}=== "${title}"`)
    for (const line of tabBody) out.push(line.trim() ? indent + '    ' + line : '')
    out.push('')
  }
  return out.join('\n')
}

export function stripHeadingAnchors(body, stats) {
  const lines = body.split('\n')
  let inFence = false
  return lines.map((line) => {
    if (line.trim().startsWith('```')) inFence = !inFence
    if (inFence) return line
    const fixed = line.replace(
      /^(\s*(?:>\s?)*#{1,6}\s+.*?)\s*\{\s*#[\w-]+\s*\}\s*$/, '$1')
    if (stats && fixed !== line) stats.anchors = (stats.anchors || 0) + 1
    return fixed
  }).join('\n')
}

// Split into segments that must not be touched (code fences,
// hand-written code-annot / project-tree HTML) and plain markdown.
function segments(body) {
  const lines = body.split('\n')
  const segs = []
  let buf = []
  let raw = null // { lines, fence, depth }
  const flush = () => { if (buf.length) { segs.push({ raw: false, text: buf.join('\n') }); buf = [] } }
  for (const line of lines) {
    if (raw) {
      raw.lines.push(line)
      if (raw.fence) {
        if (line.trim().startsWith('```')) { segs.push({ raw: true, text: raw.lines.join('\n') }); raw = null }
      } else {
        raw.depth += (line.match(/<div/g) || []).length - (line.match(/<\/div>/g) || []).length
        if (raw.depth <= 0) { segs.push({ raw: true, text: raw.lines.join('\n') }); raw = null }
      }
      continue
    }
    if (line.trim().startsWith('```')) {
      flush(); raw = { lines: [line], fence: true }; continue
    }
    if (/^\s*<div class="(?:code-annot|project-tree)"/.test(line)) {
      flush()
      const depth = (line.match(/<div/g) || []).length - (line.match(/<\/div>/g) || []).length
      if (depth <= 0) segs.push({ raw: true, text: line })
      else raw = { lines: [line], fence: false, depth }
      continue
    }
    buf.push(line)
  }
  if (raw) segs.push({ raw: true, text: raw.lines.join('\n') })
  flush()
  return segs
}

const BOLD_RE = /(?<!\\)(?<!\*)\*\*(?!\*)(?![\s。！？；：、，．,.!?;:])([^\s*](?:(?:(?!\n[ \t]*\n)(?:[^*]|\*(?!\*)))*?[^\s*])?)\*\*(?!\*)/g

function fixBoldSegment(text, stats) {
  const stash = []
  const keep = (m) => `\u0001${stash.push(m) - 1}\u0002`
  let out = text.replace(/(`+)((?:(?!\1|\n[ \t]*\n)[\s\S])*?)\1/g, keep)
  out = out.replace(BOLD_RE, (m, inner) => {
    if (stats) stats.bold = (stats.bold || 0) + 1
    return `<strong>${inner}</strong>`
  })
  return out.replace(/\u0001(\d+)\u0002/g, (_, i) => stash[Number(i)])
}

export function fixBold(body, stats) {
  return segments(body)
    .map((s) => (s.raw ? s.text : fixBoldSegment(s.text, stats)))
    .join('\n')
}

export function fixMarkdown(body, stats) {
  return fixBold(stripHeadingAnchors(convertSlashTabs(body, stats), stats), stats)
}
