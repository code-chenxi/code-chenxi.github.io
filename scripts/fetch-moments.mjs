// 构建时拉 Discussions Moments 分类的说说帖写入 public/moments.json
// 一条一帖，标题 moment-<term>，正文末尾 <!-- moment-meta {json} --> 保留时间/地点/图片
import { writeFileSync } from 'node:fs'
const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN
try {
  if (!token) throw new Error('no token')
  const q = `{repository(owner:"code-chenxi",name:"code-chenxi.github.io"){discussions(first:100,categoryId:"DIC_kwDOWeS78c4DOOgm"){nodes{number title body createdAt url}}}}`
  const r = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: q })
  })
  const data = await r.json()
  const nodes = data?.data?.repository?.discussions?.nodes || []
  const list = nodes.filter((d) => d.title.startsWith('moment-') && d.body.includes('moment-meta')).map((d) => {
    const m = d.body.match(/<!--\s*moment-meta\s*(\{.*?\})\s*-->/s)
    let meta = {}
    try { meta = m ? JSON.parse(m[1]) : {} } catch {}
    const content = d.body.replace(/<!--\s*moment-meta[\s\S]*?-->/, '').trim()
    return {
      term: d.title, number: d.number, url: d.url, content,
      datetime: meta.datetime || d.createdAt.slice(0, 19).replace('T', ' '),
      date: (meta.datetime || d.createdAt).slice(0, 10),
      location: meta.location || '', locationEn: meta.locationEn || '',
      images: meta.images || [], contentEn: meta.contentEn || ''
    }
  }).sort((a, b) => (b.datetime || '').localeCompare(a.datetime || ''))
  writeFileSync('public/moments.json', JSON.stringify({ updated: new Date().toISOString(), list }))
  console.log('moments.json:', list.length, 'items')
} catch (e) {
  writeFileSync('public/moments.json', JSON.stringify({ updated: new Date().toISOString(), list: [] }))
  console.log('moments fetch failed:', e.message)
}
