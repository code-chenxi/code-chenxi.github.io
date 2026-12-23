// 构建时抓微博热搜写入 public/hot.json（微博接口无 CORS，浏览器直连会被拦，故走构建管线）
import { writeFileSync } from 'node:fs'
try {
  const r = await fetch('https://weibo.com/ajax/side/hotSearch', {
    headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://weibo.com/' }
  })
  const data = await r.json()
  const list = (data?.data?.realtime || [])
    .filter((i) => i.word && !i.is_ad)
    .slice(0, 20)
    .map((i) => ({ word: i.word, hot: i.num || 0, label: i.label_name || '' }))
  writeFileSync('public/hot.json', JSON.stringify({ updated: new Date().toISOString(), list }))
  console.log('hot.json:', list.length, 'items')
} catch (e) {
  writeFileSync('public/hot.json', JSON.stringify({ updated: new Date().toISOString(), list: [] }))
  console.log('hot fetch failed:', e.message)
}
