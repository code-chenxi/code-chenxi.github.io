import { marked } from 'marked'
import hljs from 'highlight.js/lib/common'
import katex from 'katex'
import { siteConfig } from './site-config.js'
import { autoAnnotHtml } from './code-annot.js'
import { fixMarkdown } from './md-fix.js'

// 构建时把 posts/ 下所有 .md 打进包里
// posts/ 按分类分子目录（tech/life/vehicle），递归读取，排除模板
const files = import.meta.glob(['../posts/**/*.md', '!../posts/_templates/**', '!../posts/README.md'], { query: '?raw', import: 'default', eager: true })

function parseFrontmatter(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) return { meta: {}, body: raw }
  const meta = {}
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':')
    if (i < 0) continue
    const key = line.slice(0, i).trim()
    let val = line.slice(i + 1).trim()
    if (val.startsWith('[') && val.endsWith(']')) {
      val = val.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean)
    } else {
      val = val.replace(/^['"]|['"]$/g, '')
    }
    meta[key] = val
  }
  return { meta, body: m[2] }
}

function excerpt(body, n = 120) {
  const text = body.replace(/[#>*`\-![\]()]/g, '').replace(/\s+/g, ' ').trim()
  return text.length > n ? text.slice(0, n) + '…' : text
}

// 代码块：highlight.js 高亮 + 语言标签 + 复制按钮 + 行号
const renderer = new marked.Renderer()
const SHELL_LANGS = new Set(['bash', 'sh', 'shell', 'zsh', 'console', 'shell-session', 'powershell', 'ps1', 'pwsh', 'pwsh-session'])
const toBash = (cmd) => {
  if (cmd.includes('astral.sh/uv/install.ps1')) return 'curl -LsSf https://astral.sh/uv/install.sh | sh'
  const tp = cmd.match(/^Test-Path\s+(.+)$/)
  if (tp) return 'test -e ' + tp[1].replace(/\\/g, '/')
  const env = cmd.match(/^\$env:(\w+)\s*=\s*"?([^"]*)"?$/)
  if (env) return `export ${env[1]}="${env[2]}"`
  return cmd.replace(/\\/g, '/')
}
const toPowershell = (cmd) => {
  if (cmd.includes('astral.sh/uv/install.sh')) return 'irm https://astral.sh/uv/install.ps1 | iex'
  const env = cmd.match(/^export\s+(\w+)=(.+)$/)
  if (env) return `$env:${env[1]}=${env[2]}`
  return cmd
}
const BASH_ONLY_RE = /astral\.sh\/uv\/(?:[\w.]+\/)?install\.sh|\b(?:curl|wget)\b[^\n]*\|\s*(?:sh|bash|less)\b|^\s*(?:\$\s*)?(?:brew|sudo\s+port|apt(?:-get)?|yum|dnf|pacman)\b|(?:^|\s)(?:>>?|source|\.)\s+~\/|^\s*(?:\$\s*)?rm\s+~\/|\.bashrc|\.zshrc|generate-shell-completion\s+(?:bash|zsh|fish|elvish)\b/m
const POWERSHELL_ONLY_RE = /astral\.sh\/uv\/(?:[\w.]+\/)?install\.ps1|\birm\b[^\n]*\|\s*(?:iex|more)\b|^\s*(?:PS>\s*|\$\s*)?(?:winget|scoop)\b|\$PROFILE\b|generate-shell-completion\s+powershell\b|\$HOME\\[^\n]*\.exe\b/m
function terminalShell(text, lang) {
  const bashOnly = BASH_ONLY_RE.test(text)
  const powershellOnly = POWERSHELL_ONLY_RE.test(text)
  if (bashOnly !== powershellOnly) return bashOnly ? 'bash' : 'ps'
  if (bashOnly && powershellOnly) return ['bash', 'sh', 'zsh'].includes(lang) ? 'bash' : 'ps'
  return null
}
let inContentTab = false
// Official termy console fences carry <font color>/<span style>/<b>/<u>
// colour markup: strip it from commands/copy, keep colours in output.
const TERM_TAG_RE = /<font\s+color="([^"]+)">|<\/font>|<span\s+style="([^"]+)">|<\/span>|<u(?:\s+style="[^"]*")?>|<\/u>|<b>|<\/b>/g
const termPlain = (line) => line.replace(TERM_TAG_RE, '')
function termHtml(line) {
  let out = ''
  let pos = 0
  for (const m of line.matchAll(TERM_TAG_RE)) {
    out += escapeHtml(line.slice(pos, m.index))
    if (m[1] !== undefined) out += `<span style="color:${escapeHtml(m[1])}">`
    else if (m[2] !== undefined) {
      const styles = m[2].split(';').map((x) => x.trim())
        .filter((x) => ['color', 'background-color'].includes(x.split(':')[0].trim()))
        .join(';')
      out += styles ? `<span style="${escapeHtml(styles)}">` : '<span>'
    } else if (m[0] === '</font>' || m[0] === '</span>') out += '</span>'
    else if (m[0].startsWith('<u')) out += '<u>'
    else out += m[0]
    pos = m.index + m[0].length
  }
  return out + escapeHtml(line.slice(pos))
}
function renderTerminal(text, lang = 'console') {
  const lines = text.split('\n')
  const hasPrompt = lines.some((l) => l.startsWith('$ ') || l.startsWith('PS> '))
  // Inside a content tab the platform is already chosen by the tab:
  // console $ commands stay bash, pwsh-session stays PowerShell,
  // verbatim with no PowerShell/Bash switcher.
  const onlyShell = inContentTab
    ? (['powershell', 'ps1', 'pwsh', 'pwsh-session'].includes(lang) ||
       lines.some((l) => l.startsWith('PS> ')) ? 'ps' : 'bash')
    : terminalShell(text, lang)
  const commandsPs = []
  const commandsBash = []
  const rows = []
  for (const line of lines) {
    if (line.trim() === '---> 100%') {
      rows.push('<span class="term-line term-progress-row" data-kind="progress"><span class="term-progress"><span class="term-bar"></span></span><span class="term-pct">0%</span></span>')
    } else if (line.startsWith('$ ') || line.startsWith('PS> ') || (line.trim() && !hasPrompt)) {
      const cmd = termPlain(line.startsWith('$ ') ? line.slice(2) : line.startsWith('PS> ') ? line.slice(4) : line)
      const cmdPs = onlyShell ? cmd : toPowershell(cmd)
      const cmdBash = onlyShell ? cmd : toBash(cmd)
      commandsPs.push(cmdPs); commandsBash.push(cmdBash)
      const initial = onlyShell === 'bash' ? '$ ' + cmdBash : 'PS> ' + cmdPs
      rows.push(`<span class="term-line" data-kind="cmd" data-text="${escapeHtml(initial)}" data-text-ps="${escapeHtml('PS> ' + cmdPs)}" data-text-bash="${escapeHtml('$ ' + cmdBash)}"></span>`)
    } else if (line.trim()) {
      rows.push(`<span class="term-line term-out" data-kind="out">${termHtml(line)}</span>`)
    }
  }
  const rawPs = encodeURIComponent(commandsPs.join('\n'))
  const rawBash = encodeURIComponent(commandsBash.join('\n'))
  const rawInitial = onlyShell === 'bash' ? rawBash : rawPs
  const fastButton = rows.length > 1
    ? '<button type="button" class="term-fast" aria-label="fast">fast <span aria-hidden="true">→</span></button>'
    : ''
  const shellControl = onlyShell
    ? `<span class="code-block__lang">${onlyShell === 'bash' ? 'bash' : 'powershell'}</span>`
    : `<span class="term-tabs" role="tablist"><button type="button" class="term-tab active" data-shell="ps" role="tab" aria-selected="true">powershell</button><button type="button" class="term-tab" data-shell="bash" role="tab" aria-selected="false">bash</button></span>`
  return `<div class="code-block term-block" data-term><div class="code-block__head"><span class="mac-dots"><i></i><i></i><i></i></span>` +
    shellControl +
    `<button class="code-copy" data-code="${rawInitial}" data-code-ps="${rawPs}" data-code-bash="${rawBash}">复制</button></div>` +
    `<pre class="term-pre"><code>${rows.join('\n')}</code></pre>` +
    `${fastButton}</div>`
}
// Python blocks immediately followed by a hand-written code-annot
// diagram in the markdown: wrapAnnot pre-scans and records them
// (text -> remaining count) so renderer.code skips auto generation
// for exactly those occurrences and never duplicates the diagram.
let handwrittenAnnotBlocks = new Map()
const annotBlockKey = (text) => text.replace(/\n+$/, '')
renderer.code = ({ text, lang }) => {
  const normalizedLang = (lang || '').toLowerCase()
  if (SHELL_LANGS.has(normalizedLang)) return renderTerminal(text, normalizedLang)
  const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext'
  const highlighted = hljs.highlight(text, { language }).value
  const lines = highlighted.split('\n').map((l) => `<span class="code-line">${l || ' '}</span>`).join('')
  const raw = encodeURIComponent(text)
  const block = `<div class="code-block"><div class="code-block__head"><span class="mac-dots"><i></i><i></i><i></i></span><span class="code-block__lang">${language}</span>` +
    `<button class="code-copy" data-code="${raw}">复制</button></div>` +
    `<pre><code class="hljs language-${language}">${lines}</code></pre></div>`
  // Auto annotation diagram under multiline Python blocks (mirror of
  // the workbench renderer): skipped inside content tabs and when a
  // hand-written diagram already follows the block.
  if (inContentTab || !['python', 'py'].includes(normalizedLang)) return block
  const key = annotBlockKey(text)
  const handwritten = handwrittenAnnotBlocks.get(key) || 0
  if (handwritten > 0) {
    handwrittenAnnotBlocks.set(key, handwritten - 1)
    return block
  }
  const annot = autoAnnotHtml(text, normalizedLang)
  return annot ? block + annotCard(annot) : block
}
// 图片：居中 + 图下标题（alt），点击放大由 PostView 的 lightbox 处理
const DARK_ANNOT_IMAGES = new Set([
  '01-first-steps-uv-version.png',
  '02-skills-0-independent.png',
  '02-skills-1-select.png',
  '02-skills-2-target.png',
  '02-skills-3-copy-tool.png',
  '02-skills-4-done.png',
  '02-skills-6-copy.png',
  '03-vscode-breakpoint.png',
  '03-vscode-python-sidebar.png',
  '03-vscode-quick-fix.png',
  '03-vscode-run-button.png',
  '03-vscode-ui-tour.png',
  '04-body-image03.png',
  '04-body-image04.png',
  '04-body-image05.png',
  '10-body-nested-models-image01.png',
  '19-response-status-code-image02.png',
  '22-opentelemetry-official-image01.png',
  '29-dependencies-classes-as-dependencies-image02.png',
  '31-generate-clients-official-image02.png',
  '31-generate-clients-official-image03.png',
  '31-generate-clients-official-image04.png',
  '31-generate-clients-official-image05.png',
  '31-generate-clients-official-image06.png',
  '31-generate-clients-official-image07.png',
  '31-generate-clients-official-image08.png',
  '37-security-simple-oauth2-image05.png',
  '50-debugging-image01.png',
  'ref-02-fastapi-windows-02-fastapi-01-选择技能.png',
  'ref-02-fastapi-windows-02-fastapi-02-选择安装位置.png',
  'ref-02-fastapi-windows-02-fastapi-03-符号链接权限报错.png',
  'ref-02-fastapi-windows-02-fastapi-04-工具技能复制完成.png',
  'ref-03-vscode-python-03-vscode-01-Python扩展列表.png',
  'ref-03-vscode-python-03-vscode-02-ai-lab项目与main代码.png',
  'ref-04-fastapi-entrypoint-04-entrypoint-01-应用入口说明.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-01-登录与选择团队.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-02-确认创建应用.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-03-输入应用名称.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-04-选择项目目录.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-05-部署前确认.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-06-构建与部署完成.png',
  'ref-05-fastapicloud-ai-lab-05-cloud-07-控制台Live状态.png',
  'ref-10-fastapi-guides-02-firststeps-01-启动开发服务器.png',
])
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
renderer.image = ({ href, title, text }) => {
  const caption = (text || '').trim()
  // 行内小图标（如 uv logo）：不套 figure/图注，与文字同行
  if (/-icon\.svg($|\?)/.test(href || '')) {
    return `<img class="inline-icon" src="${escapeHtml(href)}" alt="${escapeHtml(caption)}" loading="lazy" decoding="async" />`
  }
  // Dark annotated PNGs ship generated -light/-dark siblings: light
  // mode shows the near-white variant, dark mode the transparent-
  // margin variant (no white frame; CSS toggles by theme).
  const base = (href || '').split('/').pop()
  const img = DARK_ANNOT_IMAGES.has(base)
    ? `<img class="annot-img-light" src="${escapeHtml(href.replace(/\.png$/, '-light.png'))}" alt="${escapeHtml(caption)}" loading="lazy" decoding="async" />` +
      `<img class="annot-img-dark" src="${escapeHtml(href.replace(/\.png$/, '-dark.png'))}" alt="${escapeHtml(caption)}" loading="lazy" decoding="async" />`
    : `<img src="${escapeHtml(href)}" alt="${escapeHtml(caption)}"${title ? ` title="${escapeHtml(title)}"` : ''} loading="lazy" decoding="async" />`
  return `<figure class="md-figure">${img}` +
    (caption ? `<figcaption>${escapeHtml(caption)}</figcaption>` : '') + `</figure>`
}
// 表格：上方不加标题行，表头本身说明列义
renderer.table = function ({ header, rows }) {
  const cell = (c) => `<${c.header ? 'th' : 'td'}${c.align ? ` align="${c.align}"` : ''}>${this.parser.parseInline(c.tokens)}</${c.header ? 'th' : 'td'}>`
  return `<div class="md-table-wrap"><table><thead><tr>${header.map(cell).join('')}</tr></thead>` +
    `<tbody>${rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}</tbody></table></div>\n`
}
let headingSeq = 0
renderer.heading = function ({ tokens, depth }) {
  // Inline markup in headings (**FastAPI**, `code`, links, dfn/abbr)
  // renders as markup, not flattened text. The { #anchor } suffix is
  // stripped earlier by fixMarkdown.
  const id = 'h-' + (++headingSeq)
  return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`
}
renderer.blockquote = function ({ tokens }) {
  // Official admonitions arrive as 提示：提示; keep one label.
  const inner = this.parser.parse(tokens)
    .replace(/<strong>(提示|注意|警告|危险)：\1<\/strong>/g, '<strong>$1</strong>')
  const warn = /^<p><strong>(注意|警告|危险)/.test(inner.trim())
  return `<blockquote${warn ? ' class="quote-warn"' : ''}>${inner}</blockquote>\n`
}
marked.use({ renderer })

// 从正文提取大纲（h2/h3），id 与 renderer 生成顺序一致
function extractToc(body) {
  const toc = []
  let seq = 0
  let inCode = false
  for (const line of body.split('\n')) {
    if (line.trim().startsWith('```')) inCode = !inCode
    if (inCode) continue
    const m = line.match(/^(#{1,6})\s+(.+)$/)
    if (!m) continue
    seq++
    if (m[1].length >= 2 && m[1].length <= 5) {
      toc.push({ id: 'h-' + seq, level: m[1].length, text: m[2].replace(/\s*\{\s*#[\w-]+\s*\}\s*$/, '').replace(/<\/?(?:dfn|abbr)[^>]*>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*`]/g, '').trim() })
    }
  }
  return toc
}

// 公式：$$...$$ 块级、$...$ 行内，跳过代码块与行内代码
function renderMath(body) {
  const stash = []
  const keep = (html) => `\u0001${stash.push(html) - 1}\u0002`
  let out = body.replace(/```[\s\S]*?```|`[^`\n]+`/g, (m) => keep(m))
  out = out.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) =>
    keep(`<div class="math-block">${katex.renderToString(tex.trim(), { displayMode: true, throwOnError: false })}</div>`))
  out = out.replace(/\$([^$\n]+?)\$/g, (_, tex) =>
    keep(katex.renderToString(tex.trim(), { throwOnError: false })))
  return out.replace(/\u0001(\d+)\u0002/g, (_, i) => stash[Number(i)])
}

// 文章封面：本地打包的精选图（public/covers），按分类分组、slug 哈希固定选一张，加载稳不依赖外部接口
const COVER_GROUP = {
  'Python基础': 'python', 'FastAPI开发': 'fastapi', 'Agent进阶': 'agent',
  'RAG与评估': 'rag', '部署工程化': 'deploy', '参考资料': 'ref', '学习路线': 'roadmap'
}
export const randomCover = (post) => {
  const group = COVER_GROUP[post.category] || 'misc'
  let h = 0
  for (const c of post.slug) h = (h * 31 + c.codePointAt(0)) >>> 0
  return `/covers/${group}-${h % 4}.jpg`
}

// 摘要清洗：去掉相对路径/代码路径引用，卡片上不露原始路径
function cleanSummary(text) {
  return String(text || '')
    .replace(/配套代码[：:]\s*[^，。；]*[，。；]?/g, '')
    .replace(/(?:\.\.\/)+[^\s，。；）)]+/g, '')
    .replace(/(?:examples|docs|src)\/[^\s，。；）)]+/g, '')
    .replace(/[\w.-]+\.(?:md|py)\b/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/[，。；]\s*([，。；])/g, '$1')
    .trim()
}

// 标注图卡片独立，图例折叠块在卡片下方外部，不嵌套
function splitLegend(block) {
  const tags = [...block.matchAll(/<div\b[^>]*>|<\/div>/g)]
  if (tags.length < 4) return [block, '']
  let depth = 0, start = null
  const children = []
  for (const m of tags.slice(1)) {
    if (m[0].startsWith('</')) {
      depth--
      if (depth === 0 && start !== null) { children.push([start, m.index + m[0].length]); start = null }
    } else {
      if (depth === 0) start = m.index
      depth++
    }
  }
  if (children.length < 2) return [block, '']
  const [s, e] = children[children.length - 1]
  const legend = block.slice(s, e).replace(/^<div\b/, '<div class="annot-legend"')
  const title = (block.match(/data-legend-title="([^"]+)"/) || [])[1] ||
    '这些命令的作用'
  return [block.slice(0, s) + block.slice(e),
    `<details class="fold-quote annot-fold"><summary>${escapeHtml(title)}</summary>` +
    legend + '</details>']
}

// 标注图：窗口卡片（三色点表头），图名称在右上角，图下不写名称；
// 图片图注仍在图下（renderer.image 处理）
// Top-right card name is always 标注图 -- never the section heading
// (e.g. 本节目标) or the document title. Legend folds outside/below.
function annotCard(block) {
  const [diagram, folded] = splitLegend(block)
  return '<div class="annot-card"><div class="annot-head">' +
    '<span class="mac-dots"><i></i><i></i><i></i></span>' +
    `<span class="annot-name">${escapeHtml('标注图')}</span></div>` +
    `<div class="annot-body">${diagram}</div></div>` + folded
}

function wrapAnnot(body, docTitle) {
  // Pre-scan: record Python fences immediately followed by a
  // hand-written code-annot diagram so renderer.code does not
  // auto-generate a second one for those occurrences.
  handwrittenAnnotBlocks = new Map()
  {
    const scan = body.split('\n')
    for (let i = 0; i < scan.length; i++) {
      const open = scan[i].trim().match(/^```(\S*)$/)
      if (!open) continue
      const buf = []
      let j = i + 1
      while (j < scan.length && !scan[j].trim().startsWith('```')) {
        buf.push(scan[j]); j++
      }
      let k = j + 1
      while (k < scan.length && !scan[k].trim()) k++
      if (['python', 'py'].includes(open[1].toLowerCase()) &&
          k < scan.length &&
          scan[k].trim().startsWith('<div class="code-annot"')) {
        const key = annotBlockKey(buf.join('\n'))
        handwrittenAnnotBlocks.set(
          key, (handwrittenAnnotBlocks.get(key) || 0) + 1)
      }
      i = j
    }
  }
  const lines = body.split('\n')
  const out = []
  let lastHeading = ''
  let inAnnotSection = false
  let inCode = false
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    if (line.trim().startsWith('```')) inCode = !inCode
    if (!inCode) {
      const h = line.match(/^#{1,6}\s+(.+)$/)
      if (h) {
        const t = h[1].replace(/[*`]/g, '').replace(/\{\s*#[\w-]+\s*\}\s*$/, '').trim()
        inAnnotSection = t === '标注图'
        if (t !== '标注图') lastHeading = t
      }
      if (line.trim().startsWith('<div class="code-annot"') ||
          line.trim().startsWith('<div class="project-tree"')) {
        const raw = []
        let depth = 0
        while (i < lines.length) {
          raw.push(lines[i])
          depth += (lines[i].match(/<div/g) || []).length -
            (lines[i].match(/<\/div>/g) || []).length
          i++
          if (depth <= 0) break
        }
        i--
        let block = raw.join('\n')
        let caption = ''
        const cap = block.match(/<div[^>]*>\s*图[：:]\s*([^<]+)<\/div>/)
        if (cap) { caption = cap[1].trim(); block = block.replace(cap[0], '') }
        if (block.includes('class="project-tree"')) {
          const name = caption || '项目目录结构'
          block = block.replace(
            /(<span style="margin-left:auto[^"]*">)[^<]*(<\/span>)/,
            `$1${escapeHtml(name)}$2`)
          out.push(block)
        } else {
          out.push(annotCard(block))
        }
        continue
      }
    }
    out.push(line)
  }
  return out.join('\n')
}

// 本节目标做成可折叠引用块，与紧随其后的官方正文分隔
function wrapGoals(html) {
  const m = html.match(/<h2 id="(h-\d+)">本节目标<\/h2>\s*/)
  if (!m) return html
  const listStart = m.index + m[0].length
  const open = html.slice(listStart).match(/^<(ul|ol)>/)
  if (!open) return html
  const tag = open[1]
  let depth = 0
  const re = new RegExp(`</?${tag}>`, 'g')
  re.lastIndex = listStart
  let t
  while ((t = re.exec(html))) {
    depth += t[0].startsWith('</') ? -1 : 1
    if (depth === 0) {
      const end = t.index + t[0].length
      return html.slice(0, m.index) +
        '<details class="fold-quote goals-fold">' +
        `<summary id="${m[1]}">本节目标</summary>` +
        html.slice(listStart, end) + '</details>' + html.slice(end)
    }
  }
  return html
}

// Material-style content tabs (official uv docs structure):
// === "title" followed by a four-space indented body; consecutive
// headers at the same indent form one group. Works at top level,
// inside a blockquote (> === "Windows") and inside a list item
// (indented header). Each group renders to tab-bar HTML stashed
// behind a placeholder so marked keeps the surrounding structure.
const TAB_HEADER_RE = /^((?:>\s?)*)(\s*)=== "([^"]+)"\s*$/
let tabSeq = 0
function extractTabs(md, stash) {
  const lines = md.split('\n')
  const out = []
  let i = 0
  const headerAt = (idx) => {
    const m = lines[idx] && lines[idx].match(TAB_HEADER_RE)
    return m ? { prefix: m[1], indent: m[2].length, title: m[3] } : null
  }
  const stripPrefix = (line, prefix) => {
    let rest = line
    const quotes = (prefix.match(/>/g) || []).length
    for (let q = 0; q < quotes; q++) {
      const m = rest.match(/^>\s?/)
      if (!m) return null
      rest = rest.slice(m[0].length)
    }
    return rest
  }
  while (i < lines.length) {
    const first = headerAt(i)
    if (!first) { out.push(lines[i]); i++; continue }
    const { prefix, indent } = first
    const tabs = []
    while (i < lines.length) {
      const h = headerAt(i)
      if (!h || h.prefix !== prefix || h.indent !== indent) break
      i++
      const body = []
      while (i < lines.length) {
        const rest = stripPrefix(lines[i], prefix)
        if (rest === null) break
        if (!rest.trim()) { body.push(''); i++; continue }
        const ind = rest.length - rest.trimStart().length
        if (ind < indent + 4) break
        body.push(rest.slice(indent + 4)); i++
      }
      while (body.length && !body[body.length - 1].trim()) body.pop()
      tabs.push({ title: h.title, body: body.join('\n') })
      let j = i
      while (j < lines.length) {
        const r = stripPrefix(lines[j], prefix)
        if (r !== null && !r.trim()) j++; else break
      }
      const nxt = j < lines.length ? headerAt(j) : null
      if (nxt && nxt.prefix === prefix && nxt.indent === indent) i = j
      else break
    }
    tabSeq++
    const group = tabSeq
    const buttons = tabs.map((t, idx) =>
      `<button type="button" class="content-tab${idx === 0 ? ' active' : ''}" role="tab" id="content-tab-${group}-${idx}" aria-selected="${idx === 0}" aria-controls="content-panel-${group}-${idx}" data-tab-index="${idx}">${escapeHtml(t.title)}</button>`).join('')
    const panels = tabs.map((t, idx) => {
      const prev = inContentTab
      inContentTab = true
      const html = restoreTabs(marked.parse(extractTabs(t.body, stash)), stash)
      inContentTab = prev
      return `<div class="content-tab-panel${idx === 0 ? ' active' : ''}" role="tabpanel" id="content-panel-${group}-${idx}" aria-labelledby="content-tab-${group}-${idx}"${idx === 0 ? '' : ' hidden'}>${html}</div>`
    }).join('')
    const token = `\u0001TAB${stash.length}\u0002`
    stash.push(`<div class="content-tabs" data-content-tabs><div class="content-tab-bar" role="tablist">${buttons}</div>${panels}</div>`)
    out.push(prefix + ' '.repeat(indent) + token)
  }
  return out.join('\n')
}
function restoreTabs(html, stash) {
  return html.replace(/<p>(\u0001TAB\d+\u0002)<\/p>|(\u0001TAB\d+\u0002)/g, (m, p1, p2) => {
    const idx = Number((p1 || p2).slice(4, -1))
    return stash[idx] ?? m
  })
}

// 官方 <dfn>/<abbr title="...">术语</...>：渲染成虚线下划线 tooltip
// 术语，data-tip + CSS 弹出，不留 title 避免原生提示叠加；代码区不碰。
// termy/screenshot 包裹 div 直接去掉，内层终端/图片自己渲染。
function dfnTips(body) {
  const stash = []
  const keep = (m) => `\u0001${stash.push(m) - 1}\u0002`
  const out = body
    .replace(/^> <div class="(?:termy|screenshot)">\s*$/gm, '>').replace(/^> <\/div>\s*$/gm, '>').replace(/<div class="(?:termy|screenshot)">\s*\n([\s\S]*?)\n\s*<\/div>/g, '$1')
    .replace(/```[\s\S]*?```|`[^`\n]+`/g, keep)
    .replace(/<(dfn|abbr)\s+title="([^"]*)">/g,
      (_, tag, tip) => `<${tag} class="dfn-tip" tabindex="0" data-tip="${escapeHtml(tip)}">`)
  return out.replace(/\u0001(\d+)\u0002/g, (_, i) => stash[Number(i)])
}

export const posts = Object.entries(files)
  .map(([path, raw]) => {
    const fileSlug = path.split('/').pop().replace(/\.md$/, '')
    const { meta, body } = parseFrontmatter(raw)
    return {
      slug: meta.slug || fileSlug,
      title: meta.title || fileSlug,
      date: meta.date || '',
      category: meta.category || '未分类',
      column: meta.column || '',
      series: meta.series || '',
      seriesOrder: Number(meta.seriesOrder) || 0,
      tags: Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [],
      cover: meta.cover || '',
      summary: cleanSummary(meta.summary || excerpt(body)),
      top: meta.top === 'true',
      body,
      get html() {
        headingSeq = 0
        const stash = []
        const md = extractTabs(renderMath(wrapAnnot(dfnTips(fixMarkdown(body)), meta.title || fileSlug)), stash)
        return wrapGoals(restoreTabs(marked.parse(md), stash))
      },
      toc: extractToc(body),
      words: body.replace(/\s/g, '').length
    }
  })
  .sort((a, b) => (b.top - a.top) || b.date.localeCompare(a.date))

export const categories = [...new Set(posts.map((p) => p.category))]
  .map((name) => ({ name, count: posts.filter((p) => p.category === name).length }))

export const tags = [...new Set(posts.flatMap((p) => p.tags))]
  .map((name) => ({ name, count: posts.filter((p) => p.tags.includes(name)).length }))
  .sort((a, b) => b.count - a.count)

// 专栏/系列：由文章 frontmatter 的 column / series 字段聚合
const groupBy = (key) => [...new Set(posts.map((p) => p[key]).filter(Boolean))]
  .map((name) => ({
    name,
    posts: posts.filter((p) => p[key] === name)
      .sort((a, b) => (a.seriesOrder - b.seriesOrder) || a.date.localeCompare(b.date)),
    count: posts.filter((p) => p[key] === name).length,
    latest: posts.filter((p) => p[key] === name).map((p) => p.date).sort().pop() || ''
  }))
export const columns = groupBy('column')
export const seriesList = groupBy('series')

export const site = {
  name: siteConfig.name,
  author: siteConfig.author,
  job: siteConfig.job,
  location: siteConfig.location,
  bio: siteConfig.bio,
  github: 'https://github.com/code-chenxi',
  gitee: 'https://gitee.com/codechenxi',
  email: 'codechenxi@126.com'
}
