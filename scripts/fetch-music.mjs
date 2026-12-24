// 构建时抓歌单写入 public/music.json：网易云榜单 + 预设歌手热门歌曲
// 榜单/歌手 ID 均于 2026-12-23 实测接口返回名称与曲目后加入
import { writeFileSync } from 'node:fs'
const headers = { 'User-Agent': 'Mozilla/5.0', Referer: 'https://music.163.com/' }
const mapTrack = (t) => ({
  id: t.id, name: t.name,
  artist: (t.artists || t.ar || []).map((a) => a.name).join(' / '),
  album: t.album?.name || t.al?.name || '',
  cover: (t.album?.picUrl || t.al?.picUrl || '').replace('http://', 'https://'),
  duration: Math.round((t.duration || t.dt || 0) / 1000)
})
const playlists = []
const CHARTS = [
  { id: 3778678, name: '热歌榜' }, { id: 19723756, name: '飙升榜' },
  { id: 3779629, name: '新歌榜' }, { id: 2884035, name: '原创榜' },
  { id: 991319590, name: '中文说唱榜' }, { id: 10520166, name: '国电榜' },
  { id: 5059661515, name: '民谣榜' }, { id: 21845217, name: 'KTV唛榜' },
  { id: 71385702, name: 'ACG榜' }, { id: 745956260, name: '韩语榜' },
  { id: 2809513713, name: '欧美热歌榜' }, { id: 60198, name: 'Billboard榜' },
  { id: 60131, name: 'Oricon榜' }, { id: 5059633707, name: '摇滚榜' },
  { id: 4395559, name: '华语金曲榜' }, { id: 2006508653, name: '电竞音乐榜' }
]
for (const c of CHARTS) {
  try {
    const r = await fetch(`https://music.163.com/api/playlist/detail?id=${c.id}`, { headers })
    const data = await r.json()
    const tracks = (data?.result?.tracks || []).slice(0, 50).map(mapTrack)
    if (tracks.length) playlists.push({ name: c.name, kind: 'chart', tracks })
  } catch (e) { console.log('chart failed', c.name, e.message) }
}
const ARTISTS = [
  { id: 3684, name: '林俊杰' }, { id: 6452, name: '周杰伦' }, { id: 2116, name: '陈奕迅' },
  { id: 5781, name: '薛之谦' }, { id: 7763, name: '邓紫棋' }, { id: 13193, name: '五月天' },
  { id: 4292, name: '李荣浩' }, { id: 5538, name: '汪苏泷' }, { id: 5771, name: '许嵩' },
  { id: 6472, name: '张杰' }, { id: 7217, name: '陈绮贞' }, { id: 9272, name: '孙燕姿' },
  { id: 12138269, name: '毛不易' }, { id: 861777, name: '华晨宇' },
  { id: 9621, name: '王菲' }, { id: 7214, name: '蔡健雅' }, { id: 6460, name: '张学友' },
  { id: 3691, name: '刘德华' }, { id: 12707, name: '苏打绿' }, { id: 6457, name: '张国荣' },
  { id: 5346, name: '王力宏' }, { id: 5770, name: '许巍' }, { id: 10559, name: '张惠妹' },
  { id: 6454, name: '张信哲' }, { id: 12002248, name: '沈以诚' }, { id: 8329, name: '梁咏琪' }
]
// 指定单曲（不在热门前 30 里也要收）：林俊杰《孤独娱乐》2039156235，2026-12-24 实测
const PINNED = { '林俊杰': [2039156235] }
for (const a of ARTISTS) {
  try {
    const r = await fetch(`https://music.163.com/api/artist/${a.id}`, { headers })
    const data = await r.json()
    const tracks = (data?.hotSongs || []).slice(0, 30).map(mapTrack)
    for (const pid of PINNED[a.name] || []) {
      if (tracks.some((t) => t.id === pid)) continue
      try {
        const pr = await fetch(`https://music.163.com/api/song/detail?ids=%5B${pid}%5D`, { headers })
        const pd = await pr.json()
        if (pd?.songs?.[0]) tracks.unshift(mapTrack(pd.songs[0]))
      } catch (e) { console.log('pinned failed', pid, e.message) }
    }
    if (tracks.length) playlists.push({ name: a.name, kind: 'artist', tracks })
  } catch (e) { console.log('artist failed', a.name, e.message) }
}
writeFileSync('public/music.json', JSON.stringify({ updated: new Date().toISOString(), playlists }))
console.log('music.json:', playlists.map((p) => `${p.name}:${p.tracks.length}`).join(' '),
  'total', playlists.reduce((n, p) => n + p.tracks.length, 0))
