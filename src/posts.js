import { marked } from 'marked'
import { siteConfig } from './site-config.js'

// 构建时把 posts/ 下所有 .md 打进包里
const files = import.meta.glob('../posts/*.md', { query: '?raw', import: 'default', eager: true })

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

export const posts = Object.entries(files)
  .map(([path, raw]) => {
    const slug = path.split('/').pop().replace(/\.md$/, '')
    const { meta, body } = parseFrontmatter(raw)
    return {
      slug,
      title: meta.title || slug,
      date: meta.date || '',
      category: meta.category || '未分类',
      column: meta.column || '',
      series: meta.series || '',
      seriesOrder: Number(meta.seriesOrder) || 0,
      tags: Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [],
      cover: meta.cover || '',
      summary: meta.summary || excerpt(body),
      top: meta.top === 'true',
      html: marked.parse(body),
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
  gitee: 'https://gitee.com/codechenxi'
}
