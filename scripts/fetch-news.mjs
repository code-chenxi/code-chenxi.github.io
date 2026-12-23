// 构建时抓 AI 新闻写入 public/news.json：Hacker News（Algolia）+ 量子位 RSS
import { writeFileSync } from 'node:fs'
const items = []
try {
  const since = Math.floor(Date.now() / 1000) - 3 * 86400
  const r = await fetch(`https://hn.algolia.com/api/v1/search?query=AI&tags=story&numericFilters=created_at_i>${since}&hitsPerPage=30`)
  const data = await r.json()
  for (const h of data.hits || []) {
    if (!h.title) continue
    items.push({ title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      source: 'Hacker News', time: h.created_at, points: h.points || 0 })
  }
} catch (e) { console.log('hn failed', e.message) }
try {
  const r = await fetch('https://www.qbitai.com/feed', { headers: { 'User-Agent': 'Mozilla/5.0' } })
  const xml = await r.text()
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const pick = (tag) => (m[1].match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`)) || [])[1]?.trim()
    const title = pick('title'), link = pick('link'), date = pick('pubDate')
    if (title && link) items.push({ title, url: link, source: '量子位', time: date ? new Date(date).toISOString() : '', points: 0 })
    if (items.length >= 60) break
  }
} catch (e) { console.log('qbitai failed', e.message) }
items.sort((a, b) => (b.time || '').localeCompare(a.time || ''))
writeFileSync('public/news.json', JSON.stringify({ updated: new Date().toISOString(), list: items.slice(0, 40) }))
console.log('news.json:', items.length, 'items')
