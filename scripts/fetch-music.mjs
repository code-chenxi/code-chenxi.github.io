// 构建时抓歌单写入 public/music.json：热歌榜 + 预设歌手热门歌曲
import { writeFileSync } from 'node:fs'
const headers = { 'User-Agent': 'Mozilla/5.0', Referer: 'https://music.163.com/' }
const mapTrack = (t) => ({
  id: t.id, name: t.name,
  artist: (t.artists || t.ar || []).map((a) => a.name).join(' / '),
  album: t.album?.name || t.al?.name || '',
  cover: (t.album?.picUrl || t.al?.picUrl || '').replace('http://', 'https://')
})
const playlists = []
try {
  const r = await fetch('https://music.163.com/api/playlist/detail?id=3778678', { headers })
  const data = await r.json()
  playlists.push({ name: '热歌榜', tracks: (data?.result?.tracks || []).slice(0, 50).map(mapTrack) })
} catch (e) { console.log('chart failed', e.message) }
const ARTISTS = [
  { id: 3684, name: '林俊杰' }, { id: 6452, name: '周杰伦' }, { id: 2116, name: '陈奕迅' },
  { id: 5781, name: '薛之谦' }, { id: 7763, name: '邓紫棋' }, { id: 13193, name: '五月天' }
]
for (const a of ARTISTS) {
  try {
    const r = await fetch(`https://music.163.com/api/artist/${a.id}`, { headers })
    const data = await r.json()
    playlists.push({ name: a.name, tracks: (data?.hotSongs || []).slice(0, 30).map(mapTrack) })
  } catch (e) { console.log('artist failed', a.name, e.message) }
}
writeFileSync('public/music.json', JSON.stringify({ updated: new Date().toISOString(), playlists }))
console.log('music.json:', playlists.map((p) => `${p.name}:${p.tracks.length}`).join(' '))
