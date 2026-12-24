// 构建时抓 AI 新闻写入 public/news.json：多渠道 RSS + Hacker News
import { writeFileSync } from 'node:fs'
const items = []
const FEEDS = [
  { source: '量子位', url: 'https://www.qbitai.com/feed', limit: 15, region: 'domestic' },
  { source: '雷锋网', url: 'https://www.leiphone.com/feed', limit: 15, aiOnly: true, region: 'domestic' },
  { source: '钛媒体', url: 'https://www.tmtpost.com/feed', limit: 10, aiOnly: true, region: 'domestic' },
  { source: 'InfoQ中文', url: 'https://www.infoq.cn/feed', limit: 10, aiOnly: true, region: 'domestic' },
  { source: 'IT之家', url: 'https://www.ithome.com/rss/', limit: 10, aiOnly: true, region: 'domestic' },
  { source: 'OpenAI', url: 'https://openai.com/news/rss.xml', limit: 8, region: 'intl' },
  { source: 'Google AI', url: 'https://blog.google/technology/ai/rss/', limit: 8, region: 'intl' },
  { source: 'arXiv AI', url: 'https://rss.arxiv.org/rss/cs.AI', limit: 5, region: 'intl' }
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
      items.push({ title, url: link, source: feed.source, region: feed.region, time: date ? new Date(date).toISOString() : '', points: 0 })
      if (++n >= feed.limit) break
    }
    console.log(feed.source, n)
  } catch (e) { console.log(feed.source, 'failed', e.message) }
}
try {
  const since = Math.floor(Date.now() / 1000) - 3 * 86400
  const r = await fetch(`https://hn.algolia.com/api/v1/search?query=AI&tags=story&numericFilters=created_at_i>${since}&hitsPerPage=10`)
  const data = await r.json()
  for (const h of data.hits || []) {
    if (h.title) items.push({ title: h.title, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, source: 'Hacker News', region: 'intl', time: h.created_at, points: h.points || 0 })
  }
} catch (e) { console.log('hn failed', e.message) }
// X 官方账号：走 syndication 时间线（免登录），限流时本轮跳过、下轮再试
for (const account of ['OpenAI', 'AnthropicAI', 'GoogleDeepMind', 'deepseek_ai', 'Alibaba_Qwen']) {
  try {
    const r = await fetch(`https://syndication.twitter.com/srv/timeline-profile/screen-name/${account}`,
      { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' } })
    if (!r.ok) { console.log('X', account, r.status); continue }
    const html = await r.text()
    const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/)
    if (!m) continue
    const data = JSON.parse(m[1])
    const tweets = []
    const walk = (o) => {
      if (Array.isArray(o)) o.forEach(walk)
      else if (o && typeof o === 'object') {
        if (o.full_text && o.id_str) tweets.push(o)
        Object.values(o).forEach(walk)
      }
    }
    walk(data)
    const seen = new Set()
    let n = 0
    for (const tw of tweets) {
      if (seen.has(tw.id_str) || tw.full_text.startsWith('RT @')) continue
      seen.add(tw.id_str)
      items.push({ title: `@${account}: ${tw.full_text.replace(/\s+/g, ' ').slice(0, 140)}`,
        url: `https://x.com/${account}/status/${tw.id_str}`, source: 'X', region: 'intl',
        time: tw.created_at ? new Date(tw.created_at).toISOString() : '', points: tw.favorite_count || 0 })
      if (++n >= 5) break
    }
    console.log('X', account, n)
    await new Promise((res) => setTimeout(res, 3000))
  } catch (e) { console.log('X', account, 'failed', e.message) }
}
const seenTitles = new Set()
const deduped = items.filter((i) => { const k = i.title.trim(); if (seenTitles.has(k)) return false; seenTitles.add(k); return true })
deduped.sort((a, b) => (b.time || '').localeCompare(a.time || ''))
writeFileSync('public/news.json', JSON.stringify({ updated: new Date().toISOString(), list: deduped.slice(0, 100) }))
console.log('news.json:', items.length, 'items')
