// 构建时抓 AI 新闻写入 public/news.json：多渠道 RSS + Hacker News
import { writeFileSync } from 'node:fs'
const items = []
const FEEDS = [
  { source: '量子位', url: 'https://www.qbitai.com/feed', limit: 15 },
  { source: '36氪', url: 'https://36kr.com/feed', limit: 15, aiOnly: true },
  { source: '雷锋网', url: 'https://www.leiphone.com/feed', limit: 15, aiOnly: true },
  { source: 'OpenAI', url: 'https://openai.com/news/rss.xml', limit: 10 },
  { source: 'Google AI', url: 'https://blog.google/technology/ai/rss/', limit: 10 },
  { source: 'arXiv AI', url: 'https://rss.arxiv.org/rss/cs.AI', limit: 10 }
]
const AI_RE = /AI|人工智能|大模型|模型|GPT|Claude|Gemini|DeepSeek|千问|智能体|Agent|机器人|芯片|算力/i
for (const feed of FEEDS) {
  try {
    const r = await fetch(feed.url, { headers: { 'User-Agent': 'Mozilla/5.0' } })
    const xml = await r.text()
    let n = 0
    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const pick = (tag) => (m[1].match(new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`)) || [])[1]?.trim()
      const title = pick('title')?.replace(/<[^>]+>/g, ''), link = pick('link'), date = pick('pubDate')
      if (!title || !link) continue
      if (feed.aiOnly && !AI_RE.test(title)) continue
      items.push({ title, url: link, source: feed.source, time: date ? new Date(date).toISOString() : '', points: 0 })
      if (++n >= feed.limit) break
    }
    console.log(feed.source, n)
  } catch (e) { console.log(feed.source, 'failed', e.message) }
}
try {
  const since = Math.floor(Date.now() / 1000) - 3 * 86400
  const r = await fetch(`https://hn.algolia.com/api/v1/search?query=AI&tags=story&numericFilters=created_at_i>${since}&hitsPerPage=20`)
  const data = await r.json()
  for (const h of data.hits || []) {
    if (h.title) items.push({ title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, source: 'Hacker News', time: h.created_at, points: h.points || 0 })
  }
} catch (e) { console.log('hn failed', e.message) }
items.sort((a, b) => (b.time || '').localeCompare(a.time || ''))
writeFileSync('public/news.json', JSON.stringify({ updated: new Date().toISOString(), list: items.slice(0, 80) }))
console.log('news.json:', items.length, 'items')
