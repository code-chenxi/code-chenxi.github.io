// 构建时抓网易云热歌榜写入 public/music.json，播放走官方外链
import { writeFileSync } from 'node:fs'
try {
  const r = await fetch('https://music.163.com/api/playlist/detail?id=3778678', {
    headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://music.163.com/' }
  })
  const data = await r.json()
  const list = (data?.result?.tracks || []).slice(0, 30).map((t) => ({
    id: t.id, name: t.name,
    artist: (t.artists || []).map((a) => a.name).join(' / '),
    album: t.album?.name || '', cover: (t.album?.picUrl || '').replace('http://', 'https://')
  }))
  writeFileSync('public/music.json', JSON.stringify({ updated: new Date().toISOString(), list }))
  console.log('music.json:', list.length, 'tracks')
} catch (e) {
  writeFileSync('public/music.json', JSON.stringify({ updated: new Date().toISOString(), list: [] }))
  console.log('music fetch failed:', e.message)
}
