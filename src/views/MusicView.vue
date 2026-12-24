<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { t } from '../i18n.js'

// 音乐馆：桌面播放器布局（左导航 / 中歌曲列表 / 底播放栏 / 歌词面板）
// 歌单构建时抓取 music.json；播放与歌词走 Meting 接口
const playlists = ref([])
const activeList = ref(0)
const state = ref('loading')
const keyword = ref('')
const searching = ref(false)
const searchError = ref('')
const searchKw = ref('')
const searchPage = ref(1)
const searchHasMore = ref(false)
const PAGE_SIZE = 20
const charts = computed(() => playlists.value.map((p, i) => ({ ...p, i })).filter((p) => p.kind !== 'artist'))
const artists = computed(() => playlists.value.map((p, i) => ({ ...p, i })).filter((p) => p.kind === 'artist'))
const active = computed(() => playlists.value[activeList.value] || null)
const tracks = computed(() => active.value?.tracks || [])
const shown = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  return tracks.value.map((tr, i) => ({ tr, i })).filter(({ tr }) =>
    !k || tr.name.toLowerCase().includes(k) || tr.artist.toLowerCase().includes(k) || tr.album.toLowerCase().includes(k))
})
const totalTracks = computed(() => playlists.value.reduce((n, p) => n + p.tracks.length, 0))
const headerCover = computed(() => tracks.value.find((x) => x.cover)?.cover || '')

const current = ref(-1)
const playing = ref(false)
const progress = ref(0)
const duration = ref(0)
const audio = ref(null)
const lyrics = ref([])
const lyricEl = ref(null)
const immersive = ref(false)
const topTab = ref('charts') // charts | artists | search | queue | now
const listEl = ref(null)
const myQueue = ref((() => { try { return JSON.parse(localStorage.getItem('music-queue') || '[]') } catch { return [] } })())
const dragIdx = ref(-1)
const dragOverIdx = ref(-1)
const queueTotal = computed(() => myQueue.value.reduce((n, x) => n + (x.duration || 0), 0))
function saveQueue() { try { localStorage.setItem('music-queue', JSON.stringify(myQueue.value)) } catch { /* ignore */ } }
function syncCurrentAfterQueueChange() {
  if (playingList.value?.kind !== 'queue') return
  const id = cur.value?.id
  playingList.value = { name: t('queue'), kind: 'queue', tracks: myQueue.value }
  const ni = myQueue.value.findIndex((x) => x.id === id)
  if (ni >= 0) current.value = ni
}
function addToQueue(tr) {
  if (!myQueue.value.some((x) => x.id === tr.id)) myQueue.value.push({ id: tr.id, name: tr.name, artist: tr.artist, album: tr.album, cover: tr.cover || '', picId: tr.picId, duration: tr.duration || 0 })
  saveQueue(); topTab.value = 'queue'
}
function removeFromQueue(i) { myQueue.value.splice(i, 1); saveQueue(); syncCurrentAfterQueueChange() }
function moveQueue(i, d) {
  const j = i + d; if (j < 0 || j >= myQueue.value.length) return
  const [x] = myQueue.value.splice(i, 1); myQueue.value.splice(j, 0, x); saveQueue(); syncCurrentAfterQueueChange()
}
function dropQueue(i) {
  if (dragIdx.value < 0 || dragIdx.value === i) return
  const [x] = myQueue.value.splice(dragIdx.value, 1); myQueue.value.splice(i, 0, x)
  dragIdx.value = -1; dragOverIdx.value = -1; saveQueue(); syncCurrentAfterQueueChange()
}
function clearQueue() { myQueue.value = []; saveQueue() }
function playQueue(i) {
  playingList.value = { name: t('queue'), kind: 'queue', tracks: myQueue.value }
  play(i, true)
}
const vizEl = ref(null)
const mode = ref('loop') // loop | shuffle | one
const savedVol = Number(localStorage.getItem('music-volume'))
const volume = ref(Number.isFinite(savedVol) && savedVol >= 0 && savedVol <= 1 && localStorage.getItem('music-volume') !== null ? savedVol : 1)
const muted = ref(false)
const playingList = ref(null) // 正在播放的队列，与浏览中的列表解耦
const queueTracks = computed(() => playingList.value?.tracks || [])
const cur = computed(() => queueTracks.value[current.value] || null)
const activeLyric = computed(() => {
  let idx = -1
  lyrics.value.forEach((l, i) => { if (progress.value >= l.time) idx = i })
  return idx
})
const fmt = (s) => {
  if (!isFinite(s) || s < 0) return '0:00'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}
const modeIcon = computed(() => ({ loop: 'repeat', shuffle: 'shuffle', one: 'repeat1' }[mode.value]))
const modeLabel = computed(() => t('mode_' + mode.value))

const ICONS = {
  repeat: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/></svg>',
  repeat1: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/><path d="M11 10h1v4"/></svg>',
  shuffle: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 18h4l10-12h4"/><path d="m18 4 2 2-2 2"/><path d="M2 6h4l2.5 3"/><path d="M13.5 15 16 18h4"/><path d="m18 16 2 2-2 2"/></svg>',
  prev: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 20 9 12l10-8v16Z" fill="currentColor" stroke="none"/><path d="M5 5v14"/></svg>',
  next: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 4 10 8-10 8V4Z" fill="currentColor" stroke="none"/><path d="M19 5v14"/></svg>',
  play: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4.5v15l13-7.5-13-7.5Z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>',
  lyrics: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  vol: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9.4 9.4 0 0 1 0 13"/></svg>',
  mute: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 6 6"/><path d="m22 9-6 6"/></svg>',
  expand: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M16 3h3a2 2 0 0 1 2 2v3"/><path d="M8 21H5a2 2 0 0 1-2-2v-3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>',
  grip: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></svg>',
  chevUp: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
  chevDown: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  x: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  list: '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3.5 6h.01"/><path d="M3.5 12h.01"/><path d="M3.5 18h.01"/></svg>'
}
onMounted(async () => {
  try {
    const r = await fetch('/music.json')
    const data = await r.json()
    playlists.value = data.playlists || []
    state.value = playlists.value.length ? 'ok' : 'empty'
  } catch { state.value = 'empty' }
})
onUnmounted(() => { audio.value?.pause() })
watch(activeLyric, async () => {
  await nextTick()
  const box = lyricEl.value; const line = box?.querySelector('.lyric-line.active')
  if (box && line) {
    const delta = line.getBoundingClientRect().top - box.getBoundingClientRect().top
    box.scrollTo({ top: box.scrollTop + delta - box.clientHeight / 2 + line.clientHeight / 2, behavior: 'smooth' })
  }
})
watch([volume, muted], () => { localStorage.setItem('music-volume', String(volume.value)); if (audio.value) { audio.value.volume = volume.value; audio.value.muted = muted.value } })

// 频谱可视化：Web Audio Analyser 真实数据（音频 CDN CORS 实测 *），拿不到数据时模拟波浪
let actx = null, analyser = null, vizRaf = 0
function ensureAnalyser() {
  const a = audio.value
  if (!a || analyser) { actx?.resume?.(); return }
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)()
    const src = actx.createMediaElementSource(a)
    analyser = actx.createAnalyser(); analyser.fftSize = 128; analyser.smoothingTimeConstant = 0.82
    src.connect(analyser); analyser.connect(actx.destination)
  } catch { analyser = null }
}
function drawViz() {
  cancelAnimationFrame(vizRaf)
  const cv = vizEl.value
  if (!cv) return
  const ctx = cv.getContext('2d')
  const bars = 36, data = new Uint8Array(analyser ? analyser.frequencyBinCount : 0)
  const tick = (ts) => {
    vizRaf = requestAnimationFrame(tick)
    const w = cv.width = cv.clientWidth * 2, h = cv.height = cv.clientHeight * 2
    ctx.clearRect(0, 0, w, h)
    let real = false
    if (analyser && playing.value) { analyser.getByteFrequencyData(data); real = data.some((v) => v > 0) }
    const bw = w / bars
    for (let i = 0; i < bars; i++) {
      let v
      if (real) v = data[Math.floor(Math.pow(i / bars, 1.6) * data.length * 0.85)] / 255
      else if (playing.value) v = 0.25 + 0.55 * Math.abs(Math.sin(ts / 420 + i * 0.55)) * Math.abs(Math.sin(ts / 1300 + i * 0.21))
      else v = 0.06
      const bh = Math.max(4, v * h)
      const g = ctx.createLinearGradient(0, h - bh, 0, h)
      g.addColorStop(0, '#ff9a62'); g.addColorStop(0.55, '#a855f7'); g.addColorStop(1, '#5b6cff')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.roundRect(i * bw + bw * 0.18, h - bh, bw * 0.64, bh, bw * 0.3); ctx.fill()
    }
  }
  vizRaf = requestAnimationFrame(tick)
}
watch([playing, topTab, immersive], async () => { await nextTick(); if (playing.value) ensureAnalyser(); drawViz() })
onMounted(async () => { await nextTick(); drawViz() })
async function loadLyrics(id) {
  lyrics.value = []
  const parse = (text) => text.split('\n').map((line) => {
    const m = line.match(/\[(\d+):([\d.]+)\](.*)/)
    return m ? { time: +m[1] * 60 + +m[2], text: m[3].trim() } : null
  }).filter((l) => l && l.text)
  try {
    const r = await fetch(`https://api.injahow.cn/meting/?server=netease&type=lrc&id=${id}`)
    const text = await r.text()
    const timed = parse(text)
    if (timed.length) { lyrics.value = timed; return }
    // 无时间轴的纯文本歌词：按时长均分估算，跟随滚动
    const lines = text.split('\n').map((x) => x.trim()).filter(Boolean)
    if (lines.length) {
      const total = cur.value?.duration || lines.length * 3.5
      lyrics.value = lines.map((text, i) => ({ time: (total / lines.length) * i, text }))
      return
    }
    throw new Error('empty')
  } catch {
    try {
      const r = await fetch(`https://music-api.gdstudio.xyz/api.php?types=lyric&source=netease&id=${id}`)
      const d = await r.json()
      const timed = parse(d.lyric || '')
      if (timed.length) { lyrics.value = timed; return }
      const lines = (d.lyric || '').split('\n').map((x) => x.trim()).filter(Boolean)
      const total = cur.value?.duration || lines.length * 3.5
      lyrics.value = lines.map((text, i) => ({ time: (total / Math.max(lines.length, 1)) * i, text }))
    } catch { lyrics.value = [] }
  }
}

let sourceIdx = 0
async function loadSource(tr) {
  const a = audio.value
  if (sourceIdx === 0) {
    a.src = `https://api.injahow.cn/meting/?server=netease&type=url&id=${tr.id}`
  } else {
    try {
      const r = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${tr.id}&br=320`)
      const d = await r.json()
      if (!d.url) throw new Error('no url')
      a.src = d.url
    } catch { playing.value = false; return }
  }
  a.onerror = () => { if (sourceIdx === 0) { sourceIdx = 1; loadSource(tr) } }
  a.play().then(() => { playing.value = true }).catch(() => { playing.value = false })
}
function onMeta() {
  const a = audio.value
  duration.value = a.duration || duration.value
  const expect = cur.value?.duration || 0
  if (sourceIdx === 0 && a.duration && ((expect > 90 && a.duration < expect * 0.6) || (!expect && a.duration <= 60))) {
    sourceIdx = 1
    if (cur.value) loadSource(cur.value)
    return
  }
  // 播放拿到真实时长后回填列表（搜索结果时长先估算、后校正）
  if (cur.value && a.duration > 60) cur.value.duration = Math.round(a.duration)
}
function play(i, fromQueue = false) {
  const list = fromQueue ? queueTracks.value : tracks.value
  if (!fromQueue && playingList.value === active.value && current.value === i) { toggle(); return }
  if (!fromQueue) playingList.value = active.value
  current.value = i
  progress.value = 0
  duration.value = list[i]?.duration || 0
  const tr = list[i]
  loadLyrics(tr.id)
  fetchCover(tr)
  const a = audio.value
  a.volume = volume.value; a.muted = muted.value
  // injahow Meting 主源（实测整首），GDStudio 兜底；试听时长自动切源
  sourceIdx = 0
  loadSource(tr)
}
function toggle() {
  const a = audio.value
  if (!a || current.value < 0) { if (tracks.value.length) play(0); return }
  if (a.paused) { a.play(); playing.value = true } else { a.pause(); playing.value = false }
}
function step(d) {
  const q = queueTracks.value.length ? queueTracks.value : tracks.value
  if (!q.length) return
  if (mode.value === 'shuffle' && q.length > 1) {
    let n = current.value
    while (n === current.value) n = Math.floor(Math.random() * q.length)
    play(n, true); return
  }
  play((current.value + d + q.length) % q.length, true)
}
function onEnded() {
  if (mode.value === 'one') { audio.value.currentTime = 0; audio.value.play().catch(() => {}); return }
  step(1)
}
function cycleMode() { mode.value = { loop: 'shuffle', shuffle: 'one', one: 'loop' }[mode.value] }
function seek(e) {
  const a = audio.value
  if (!a || !duration.value) return
  const rect = e.currentTarget.getBoundingClientRect()
  a.currentTime = ((e.clientX - rect.left) / rect.width) * duration.value
  progress.value = a.currentTime
}
// 全网搜索：GDStudio 免费 API（实测 CORS 可用，pages 分页），结果作为临时歌单可直接播放
async function searchOnline(page = 1) {
  const kw = (page === 1 ? keyword.value : searchKw.value).trim()
  if (!kw || searching.value) return
  searching.value = true; searchError.value = ''
  try {
    const r = await fetch(`https://music-api.gdstudio.xyz/api.php?types=search&source=netease&name=${encodeURIComponent(kw)}&count=${PAGE_SIZE}&pages=${page}`)
    const d = await r.json()
    if (!Array.isArray(d) || !d.length) { searchError.value = t(page > 1 ? 'searchNone' : 'searchNone'); return }
    const list = { name: `${t('searchResult')}：${kw}`, kind: 'search', tracks: d.map((x) => ({
      id: Number(x.id), name: x.name, artist: (x.artist || []).join(' / '), album: x.album || '',
      cover: '', picId: x.pic_id, duration: 0 })) }
    const old = playlists.value.findIndex((p) => p.kind === 'search')
    if (old >= 0) playlists.value.splice(old, 1, list); else playlists.value.push(list)
    activeList.value = playlists.value.indexOf(list); topTab.value = 'search'
    searchKw.value = kw; searchPage.value = page; searchHasMore.value = d.length >= PAGE_SIZE
    keyword.value = '' // 只切列表，不打断正在播放
    fetchCover(list.tracks[0])
    fillDurations(list.tracks)
  } catch { searchError.value = t('searchFail') } finally { searching.value = false }
}
// GDStudio 搜索无时长字段：用播放地址 size/码率推算时长（实测与真实时长误差 <1s），播放时再校正
// 全行并行补查 + 失败重试 + localStorage 缓存，避免后排一直是「—」
const durCache = (() => { try { return JSON.parse(localStorage.getItem('music-durations') || '{}') } catch { return {} } })()
async function fillDurations(list) {
  await Promise.all(list.map(async (tr) => {
    if (durCache[tr.id]) { tr.duration = durCache[tr.id]; return }
    tr.durationLoading = true
    for (let attempt = 0; attempt < 3 && !tr.duration; attempt++) {
      try {
        const r = await fetch(`https://music-api.gdstudio.xyz/api.php?types=url&source=netease&id=${tr.id}&br=320`)
        const d = await r.json()
        if (d.size && d.br) tr.duration = Math.round(d.size * 8 / (d.br * 1000))
      } catch { /* retry below */ }
      if (!tr.duration && attempt < 2) await new Promise((res) => setTimeout(res, 600 * (attempt + 1)))
    }
    tr.durationLoading = false
    if (tr.duration) {
      durCache[tr.id] = tr.duration
      try { localStorage.setItem('music-durations', JSON.stringify(durCache)) } catch { /* ignore */ }
    }
  }))
}
async function fetchCover(tr) {
  if (!tr || tr.cover || !tr.picId) return
  try {
    const r = await fetch(`https://music-api.gdstudio.xyz/api.php?types=pic&source=netease&id=${tr.picId}&size=400`)
    const d = await r.json()
    if (d.url) tr.cover = d.url
  } catch { /* cover optional */ }
}
function openTab(tab) {
  topTab.value = tab
  if (tab === 'charts' && active.value?.kind !== 'chart' && charts.value.length) activeList.value = charts.value[0].i
  if (tab === 'artists' && active.value?.kind !== 'artist' && artists.value.length) activeList.value = artists.value[0].i
}
async function setList(i) {
  activeList.value = i; keyword.value = '' // 只切浏览列表，播放队列不动
  await nextTick(); listEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
</script>

<template>
  <div class="music-page" :class="{ immersive }">
    <div class="music-bg" :style="cur?.cover ? { backgroundImage: `url(${cur.cover})` } : {}"></div>
    <div class="music-veil"></div>
    <div class="music-inner">
      <div class="music-head">
        <a class="back-blog" href="#/">← {{ t('backHome') }}</a>
        <span class="music-head__eyebrow">MUSIC HALL</span>
        <div v-if="totalTracks" class="music-stats">
          <span class="music-stat"><strong>{{ charts.length }}</strong>{{ t('charts') }}</span>
          <span class="music-stat"><strong>{{ artists.length }}</strong>{{ t('artists') }}</span>
          <span class="music-stat"><strong>{{ playlists.length }}</strong>{{ t('playlistsUnit') }}</span>
          <span class="music-stat"><strong>{{ totalTracks }}</strong>{{ t('tracksUnit') }}</span>
        </div>
      </div>

      <nav v-if="!immersive" class="music-tabs" role="tablist">
        <button class="music-tab" :class="{ active: topTab === 'charts' }" @click="openTab('charts')">🔥 {{ t('charts') }}</button>
        <button class="music-tab" :class="{ active: topTab === 'artists' }" @click="openTab('artists')">🎤 {{ t('artists') }}</button>
        <button class="music-tab" :class="{ active: topTab === 'search' }" @click="openTab('search')">🔎 {{ t('searchOnline') }}</button>
        <button class="music-tab" :class="{ active: topTab === 'queue' }" @click="openTab('queue')">🎧 {{ t('queue') }}<span v-if="myQueue.length" class="music-tab__badge">{{ myQueue.length }}</span></button>
        <button class="music-tab" :class="{ active: topTab === 'now' }" @click="openTab('now')">💿 {{ t('nowPlaying') }}</button>
      </nav>

      <div class="app">
        <section v-if="!immersive && (topTab === 'charts' || topTab === 'artists')" class="tab-cards">
          <button v-for="p in (topTab === 'charts' ? charts : artists)" :key="p.name" class="side-card" :class="{ active: p.i === activeList }" @click="setList(p.i)">
            <img v-if="p.tracks[0]?.cover" class="side-card__cover" :src="p.tracks[0].cover" alt="" loading="lazy" />
            <span v-else class="side-card__cover side-card__cover--ph">{{ topTab === 'charts' ? '🔥' : '🎤' }}</span>
            <span class="side-card__name">{{ p.name }}</span>
            <span class="side-card__count">{{ p.tracks.length }} {{ t('tracksUnit') }}</span>
          </button>
        </section>

        <section v-if="!immersive && topTab === 'search'" class="search-panel">
          <div class="search-panel__row">
            <input v-model="keyword" class="song-search song-search--big" type="search" :placeholder="t('searchSong')" @keyup.enter="searchOnline(1)" />
            <button class="search-online search-online--big" :disabled="searching || !keyword.trim()" @click="searchOnline(1)">{{ searching ? t('searching') : t('searchOnline') }}</button>
          </div>
          <p v-if="searchError" class="empty-tip">{{ searchError }}</p>
          <p v-else-if="active?.kind !== 'search'" class="empty-tip">{{ t('searchSong') }}</p>
        </section>

        <!-- 歌曲列表：榜单/歌手选中项或搜索结果，全宽展示 -->
        <section v-if="!immersive && (topTab === 'charts' || topTab === 'artists' || (topTab === 'search' && active?.kind === 'search'))" ref="listEl" class="app-main">
          <div class="list-head">
            <img v-if="headerCover" class="list-head__cover" :src="headerCover" alt="" />
            <div v-else class="list-head__cover list-head__cover--ph">🎵</div>
            <div class="list-head__meta">
              <span class="list-head__kind">{{ active?.kind === 'artist' ? '🎤 ' + t('artists') : active?.kind === 'search' ? '🔎 ' + t('searchOnline') : '🔥 ' + t('charts') }}</span>
              <h2 class="list-head__name">{{ active?.name || t('music') }}</h2>
              <p class="list-head__sub">{{ tracks.length }} {{ t('tracksUnit') }}</p>
              <div class="list-head__actions">
                <button class="play-all" :disabled="!tracks.length" @click="play(0)"><span v-html="ICONS.play"></span>{{ t('playAll') }}</button>
              </div>
            </div>
          </div>

          <div v-if="state === 'loading'" class="music-skeleton"><div v-for="n in 8" :key="n" class="sk-row"></div></div>
          <p v-else-if="state === 'empty'" class="empty-tip">{{ t('musicEmpty') }}</p>
          <template v-else>
            <div v-if="active?.kind === 'search'" class="search-pager search-pager--top">
              <button class="pager-btn" :disabled="searchPage <= 1 || searching" @click="searchOnline(searchPage - 1)">{{ t('prevPage') }}</button>
              <span class="pager-info">{{ searchKw }} · {{ t('pageUnit') }} {{ searchPage }}</span>
              <button class="pager-btn" :disabled="!searchHasMore || searching" @click="searchOnline(searchPage + 1)">{{ searching ? t('searching') : t('nextPage') }}</button>
            </div>
            <div class="song-table__head">
              <span class="col-idx">#</span><span class="col-name">{{ t('song') }}</span>
              <span class="col-artist">{{ t('singer') }}</span><span class="col-album">{{ t('album') }}</span>
              <span class="col-dur">{{ t('duration') }}</span>
            </div>
            <div class="song-list">
              <div v-for="{ tr, i } in shown" :key="tr.id + '-' + i" class="song-row" :class="{ active: cur && tr.id === cur.id }" @click="play(i)">
                <span class="col-idx">
                  <span v-if="cur && tr.id === cur.id && playing" class="eq-mini"><i></i><i></i><i></i></span>
                  <template v-else>{{ i + 1 }}</template>
                </span>
                <span class="col-name">
                  <img v-if="tr.cover" class="song-cover" :src="tr.cover" alt="" loading="lazy" />
                  <span class="song-name-wrap"><span class="song-name">{{ tr.name }}</span><span class="song-sub">{{ tr.artist }}</span></span>
                </span>
                <span class="col-artist">{{ tr.artist }}</span>
                <span class="col-album">{{ tr.album }}</span>
                <span class="col-dur">{{ tr.duration ? fmt(tr.duration) : tr.durationLoading ? '…' : '—' }}</span>
                <button class="row-add" :title="t('addQueue')" @click.stop="addToQueue(tr)">+</button>
              </div>
              <div v-if="active?.kind === 'search'" class="search-pager">
                <button class="pager-btn" :disabled="searchPage <= 1 || searching" @click="searchOnline(searchPage - 1)">{{ t('prevPage') }}</button>
                <span class="pager-info">{{ searchKw }} · {{ t('pageUnit') }} {{ searchPage }}</span>
                <button class="pager-btn" :disabled="!searchHasMore || searching" @click="searchOnline(searchPage + 1)">{{ t('nextPage') }}</button>
              </div>
              <p v-if="searchError" class="empty-tip">{{ searchError }}</p>
              <p v-else-if="!shown.length" class="empty-tip">{{ t('noResult') }}</p>
            </div>
          </template>
        </section>

        <!-- 正在播放 / 歌词 -->
        <aside v-if="immersive || topTab === 'now'" class="app-now">
          <div class="now-left">
            <div class="vinyl-wrap">
              <div class="vinyl" :class="{ spinning: playing }">
                <img v-if="cur?.cover" class="vinyl-cover" :src="cur.cover" alt="" />
                <span v-else class="vinyl-emoji">🎵</span>
                <span class="vinyl-hole"></span>
              </div>
              <svg class="tonearm" :class="{ on: playing }" viewBox="0 0 100 150" aria-hidden="true"><line x1="84" y1="16" x2="30" y2="122" stroke="#c9c9d4" stroke-width="5" stroke-linecap="round"/><rect x="18" y="116" width="15" height="30" rx="4" fill="url(#taGrad)" transform="rotate(27 25 131)"/><defs><linearGradient id="taGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff9a62"/><stop offset="1" stop-color="#a855f7"/></linearGradient></defs><circle cx="84" cy="16" r="15" fill="#b9b9c6"/><circle cx="84" cy="16" r="7" fill="#55555f"/></svg>
            </div>
            <canvas ref="vizEl" class="viz"></canvas>
            <h3 class="now-title">{{ cur ? cur.name : t('musicPick') }}</h3>
            <p class="now-artist">{{ cur ? cur.artist : '' }}</p>
          </div>
          <div ref="lyricEl" class="lyrics">
            <p v-if="!cur" class="lyric-line">🎵</p>
            <p v-else-if="!lyrics.length" class="lyric-line">{{ t('lyricLoading') }}</p>
            <p v-for="(l, i) in lyrics" :key="i" class="lyric-line" :class="{ active: i === activeLyric }">{{ l.text }}</p>
          </div>
        </aside>
      </div>

      <div v-if="!immersive && topTab === 'queue'" class="queue-panel queue-panel--page">
        <div class="queue-head">
          <strong class="queue-title">🎧 {{ t('queue') }}
            <span class="queue-count">{{ myQueue.length }} {{ t('tracksUnit') }}<template v-if="queueTotal"> · {{ fmt(queueTotal) }}</template></span>
          </strong>
          <span class="queue-head__ops">
            <button class="queue-playall" :disabled="!myQueue.length" @click="playQueue(0)"><span v-html="ICONS.play"></span>{{ t('playAll') }}</button>
            <button class="queue-clear" :disabled="!myQueue.length" @click="clearQueue">{{ t('clearQueue') }}</button>
          </span>
        </div>
        <div v-if="!myQueue.length" class="queue-empty"><span class="queue-empty__icon">🎧</span><p>{{ t('queueEmpty') }}</p></div>
        <div v-else class="queue-list">
          <div v-for="(tr, i) in myQueue" :key="tr.id" class="queue-row"
            :class="{ active: cur && tr.id === cur.id, dragging: dragIdx === i, 'drop-target': dragOverIdx === i && dragIdx !== i }"
            draggable="true" @dragstart="dragIdx = i" @dragend="dragIdx = -1; dragOverIdx = -1"
            @dragover.prevent="dragOverIdx = i" @drop="dropQueue(i)">
            <span class="queue-grip" v-html="ICONS.grip"></span>
            <span class="queue-cover" @click="playQueue(i)">
              <img v-if="tr.cover" :src="tr.cover" alt="" loading="lazy" />
              <span v-else class="queue-cover__ph">🎵</span>
              <span v-if="cur && tr.id === cur.id && playing" class="queue-eq"><i></i><i></i><i></i></span>
              <span v-else class="queue-cover__play" v-html="ICONS.play"></span>
            </span>
            <span class="queue-meta" @click="playQueue(i)">
              <span class="queue-name">{{ tr.name }}</span>
              <span class="queue-artist">{{ tr.artist }}</span>
            </span>
            <span class="queue-album">{{ tr.album || '—' }}</span>
            <span class="queue-dur">{{ tr.duration ? fmt(tr.duration) : '--:--' }}</span>
            <span class="queue-ops">
              <button :disabled="i === 0" title="↑" @click.stop="moveQueue(i, -1)" v-html="ICONS.chevUp"></button>
              <button :disabled="i === myQueue.length - 1" title="↓" @click.stop="moveQueue(i, 1)" v-html="ICONS.chevDown"></button>
              <button class="queue-remove" title="✕" @click.stop="removeFromQueue(i)" v-html="ICONS.x"></button>
            </span>
          </div>
        </div>
      </div>

      <!-- 底部播放栏 -->
      <div class="player-bar-wrap">
        <div class="pb-progress" @click="seek">
          <div class="pb-progress__fill" :style="{ width: duration ? (progress / duration * 100) + '%' : '0%' }"></div>
        </div>
        <div class="pb">
          <div class="pb-song">
            <img v-if="cur?.cover" class="pb-cover" :class="{ spinning: playing }" :src="cur.cover" alt="" />
            <span v-else class="pb-cover pb-cover--ph">🎵</span>
            <span class="pb-meta">
              <span class="pb-name">{{ cur ? cur.name : t('musicPick') }}</span>
              <span class="pb-artist">{{ cur ? cur.artist : '—' }}</span>
            </span>
          </div>
          <div class="pb-center">
            <div class="pb-controls">
              <button class="pb-btn" :title="modeLabel" @click="cycleMode" v-html="ICONS[modeIcon]"></button>
              <button class="pb-btn" @click="step(-1)" v-html="ICONS.prev"></button>
              <button class="pb-btn play" @click="toggle" v-html="playing ? ICONS.pause : ICONS.play"></button>
              <button class="pb-btn" @click="step(1)" v-html="ICONS.next"></button>
              <button class="pb-btn" :class="{ on: topTab === 'now' }" :title="t('lyrics')" @click="openTab('now')" v-html="ICONS.lyrics"></button>
              <button class="pb-btn" :class="{ on: topTab === 'queue' }" :title="t('queue')" @click="openTab('queue')" v-html="ICONS.list"></button>
              <button class="pb-btn" :class="{ on: immersive }" title="沉浸式" @click="immersive = !immersive" v-html="ICONS.expand"></button>
            </div>
            <div class="pb-time">{{ fmt(progress) }} / {{ fmt(duration) }}<span v-if="cur"> · {{ modeLabel }}</span></div>
          </div>
          <div class="pb-volume">
            <button class="pb-btn small" @click="muted = !muted" v-html="muted || volume === 0 ? ICONS.mute : ICONS.vol"></button>
            <input v-model.number="volume" class="vol" type="range" min="0" max="1" step="0.01" @input="muted = false" />
          </div>
        </div>
      </div>
    </div>
    <audio ref="audio" crossorigin="anonymous" @timeupdate="progress = audio.currentTime"
      @loadedmetadata="onMeta"
      @ended="onEnded" @pause="playing = false" @play="playing = true"></audio>
  </div>
</template>

<style scoped>
.music-page { position: relative; min-height: 100vh; min-height: 100dvh; overflow: hidden; isolation: isolate;
  padding: 30px clamp(16px, 3vw, 44px) 26px; box-sizing: border-box; }
.back-blog { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 16px; padding: 9px 18px;
  border-radius: 999px; color: #fff; font-size: 14px; font-weight: 800; text-decoration: none;
  background: linear-gradient(135deg, #5b6cff, #a855f7, #ff9a62); box-shadow: 0 12px 28px rgba(124,92,246,.45);
  transition: transform .2s ease; }
.back-blog:hover { transform: translateY(-2px); }
.music-bg { position: absolute; inset: -40px; z-index: -2; background: url('/cover-bg.jpg') center/cover no-repeat;
  filter: blur(34px) saturate(1.25); transform: scale(1.08); transition: background-image .6s ease; }
.music-veil { position: absolute; inset: 0; z-index: -1;
  background: linear-gradient(155deg, rgba(16,14,44,.84), rgba(58,28,92,.78) 55%, rgba(120,52,40,.68)); }
.music-head { color: #fff; margin-bottom: 22px; display: flex; flex-direction: column; align-items: flex-start; }
.music-head__eyebrow { font-size: 12px; font-weight: 800; letter-spacing: .28em;
  background: linear-gradient(90deg, #a5b0ff, #ffb38a); -webkit-background-clip: text; background-clip: text; color: transparent; }
.music-head__title { margin: 6px 0 4px; font-size: clamp(30px, 4vw, 42px); font-weight: 900; }
.music-head__desc { margin: 0; color: rgba(255,255,255,.72); font-size: 14.5px; }

.app { display: grid; grid-template-columns: 208px minmax(0, 1fr) 300px; gap: 16px; align-items: start; }
.app-side, .app-main, .app-now {
  background: linear-gradient(160deg, rgba(91,108,255,.20), rgba(255,154,98,.10)), rgba(10,14,30,.58);
  border: 1px solid rgba(168,140,255,.35); border-radius: 22px; box-shadow: 0 18px 40px rgba(0,0,0,.35);
  backdrop-filter: blur(14px); color: #fff; }
.app-side { padding: 16px 12px; position: sticky; top: 84px; max-height: calc(100vh - 220px); overflow-y: auto; scrollbar-width: thin; }
.app-side__group { margin: 14px 10px 8px; font-size: 12.5px; font-weight: 800; letter-spacing: .08em; color: rgba(255,255,255,.6); }
.app-side__group:first-child { margin-top: 2px; }
.app-side__item { display: flex; justify-content: space-between; align-items: center; width: 100%; border: none; cursor: pointer;
  background: transparent; color: rgba(255,255,255,.88); font-size: 15px; font-weight: 700;
  padding: 10px 12px; border-radius: 13px; transition: all .2s ease; text-align: left; }
.app-side__item:hover { background: rgba(255,255,255,.12); transform: translateX(2px); }
.app-side__item.active { background: linear-gradient(135deg, #5b6cff, #a855f7 60%, #ff9a62 140%); color: #fff;
  box-shadow: 0 10px 24px rgba(124,92,246,.45); }
.app-side__count { font-size: 12px; opacity: .75; font-family: 'JetBrains Mono', Consolas, monospace; }

.app-main { padding: 22px; min-height: 560px; }
.list-head { display: flex; gap: 22px; align-items: flex-end; margin-bottom: 20px; }
.list-head__cover { width: 148px; height: 148px; border-radius: 20px; object-fit: cover; flex-shrink: 0;
  box-shadow: 0 22px 44px rgba(0,0,0,.5); border: 1px solid rgba(255,255,255,.2); }
.list-head__cover--ph { display: flex; align-items: center; justify-content: center; font-size: 56px;
  background: linear-gradient(135deg, #5b6cff, #a855f7, #ff9a62); }
.list-head__kind { font-size: 12.5px; font-weight: 800; letter-spacing: .1em; color: #ffb38a; }
.list-head__name { margin: 4px 0 2px; font-size: clamp(28px, 3.4vw, 40px); font-weight: 900; line-height: 1.15; }
.list-head__sub { margin: 0 0 14px; color: rgba(255,255,255,.68); font-size: 13.5px; }
.list-head__actions { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.play-all { border: none; cursor: pointer; padding: 11px 26px; border-radius: 999px; color: #fff;
  font-size: 15px; font-weight: 800; background: linear-gradient(120deg, #5b6cff, #a855f7 55%, #ff9a62);
  box-shadow: 0 12px 28px rgba(168,85,247,.5); transition: all .22s ease; }
.play-all:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(168,85,247,.6); }
.play-all:disabled { opacity: .5; cursor: default; }
.song-search { border: 1px solid rgba(255,255,255,.25); background: rgba(255,255,255,.10); color: #fff;
  border-radius: 999px; padding: 10px 18px; font-size: 14px; outline: none; width: 264px; max-width: 100%; box-sizing: border-box; }
.song-search::placeholder { color: rgba(255,255,255,.55); }
.song-search:focus { border-color: rgba(255,179,138,.8); background: rgba(255,255,255,.16); }

.song-table__head, .song-row { display: grid; grid-template-columns: 44px minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.1fr) 56px;
  gap: 14px; align-items: center; padding: 10px 14px; }
.song-table__head { font-size: 12.5px; font-weight: 800; letter-spacing: .06em; color: rgba(255,255,255,.55);
  border-bottom: 1px solid rgba(255,255,255,.14); }
.song-list { max-height: 620px; overflow-y: auto; scrollbar-width: thin; }
.song-row { width: 100%; border: none; background: transparent; cursor: pointer; text-align: left;
  border-radius: 14px; color: rgba(255,255,255,.82); font-size: 14.5px; transition: background .18s ease; }
.song-row:nth-child(even) { background: rgba(255,255,255,.035); }
.song-row:hover { background: rgba(255,255,255,.11); }
.song-row.active { background: linear-gradient(90deg, rgba(91,108,255,.35), rgba(255,154,98,.22)); color: #fff; }
.col-idx { font-family: 'JetBrains Mono', Consolas, monospace; font-size: 13px; color: rgba(255,255,255,.6); text-align: center; }
.song-row.active .col-idx { color: #ffb38a; }
.col-name { display: flex; align-items: center; gap: 12px; min-width: 0; }
.song-cover { width: 42px; height: 42px; border-radius: 10px; object-fit: cover; flex-shrink: 0; box-shadow: 0 6px 16px rgba(0,0,0,.35); }
.song-name-wrap { display: flex; flex-direction: column; min-width: 0; }
.song-sub { display: none; }
.song-name { font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.col-artist, .col-album { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.col-dur { font-family: 'JetBrains Mono', Consolas, monospace; font-size: 13px; color: rgba(255,255,255,.6); text-align: right; }
.eq-mini { display: inline-flex; align-items: flex-end; gap: 2.5px; height: 16px; }
.eq-mini i { width: 4px; border-radius: 2px; background: linear-gradient(180deg, #ff9a62, #a855f7); animation: eq-b 0.9s ease-in-out infinite; }
.eq-mini i:nth-child(2) { animation-delay: .18s; } .eq-mini i:nth-child(3) { animation-delay: .36s; }
@keyframes eq-b { 0%,100% { height: 5px; } 50% { height: 16px; } }

.app-now { padding: 26px 22px 20px; text-align: center; position: sticky; top: 84px; }
.vinyl { position: relative; width: 208px; height: 208px; margin: 0 auto; border-radius: 50%;
  background: repeating-radial-gradient(circle, #111 0 2px, #1d1d22 2px 4px);
  box-shadow: 0 30px 60px rgba(0,0,0,.6), 0 0 50px rgba(138,92,246,.4);
  display: flex; align-items: center; justify-content: center; }
.vinyl.spinning { animation: vinyl-spin 9s linear infinite; }
@keyframes vinyl-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
.vinyl-cover { width: 118px; height: 118px; border-radius: 50%; object-fit: cover; border: 5px solid rgba(255,255,255,.18); }
.vinyl-emoji { font-size: 60px; }
.vinyl-hole { position: absolute; width: 18px; height: 18px; border-radius: 50%; background: #0b0f1e; border: 3px solid rgba(255,255,255,.35); }
.now-title { margin: 18px 0 2px; font-size: 20px; font-weight: 800; }
.now-artist { margin: 0; font-size: 13.5px; color: rgba(255,255,255,.68); }
.lyrics { height: 300px; overflow-y: auto; margin-top: 16px; scrollbar-width: none;
  mask-image: linear-gradient(180deg, transparent, #000 16%, #000 84%, transparent); }
.lyrics::-webkit-scrollbar { display: none; }
.lyric-line { margin: 0; padding: 7px 4px; font-size: 15px; line-height: 1.6; color: rgba(255,255,255,.48); transition: all .3s ease; }
.lyric-line.active { font-size: 17.5px; font-weight: 800;
  background: linear-gradient(90deg, #fff, #ffb38a); -webkit-background-clip: text; background-clip: text; color: transparent; }

.player-bar-wrap { position: sticky; bottom: 14px; margin-top: 16px; z-index: 5;
  background: linear-gradient(160deg, rgba(91,108,255,.30), rgba(255,154,98,.16)), rgba(10,14,30,.72);
  border: 1px solid rgba(168,140,255,.45); border-radius: 22px; backdrop-filter: blur(18px);
  padding: 16px 20px 4px; box-shadow: 0 24px 54px rgba(0,0,0,.5); color: #fff; }
.pb-progress { height: 8px; border-radius: 999px; background: rgba(255,255,255,.16); cursor: pointer; }
.pb-progress__fill { height: 100%; background: linear-gradient(90deg, #5b6cff, #a855f7, #ff9a62);
  border-radius: 999px; transition: width .3s linear; position: relative; }
.pb-progress__fill::after { content: ''; position: absolute; right: -6px; top: 50%; width: 14px; height: 14px;
  transform: translateY(-50%); border-radius: 50%; background: #fff; box-shadow: 0 2px 10px rgba(0,0,0,.45); }
.pb { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); gap: 16px; align-items: center; padding: 14px 0 12px; }
.pb-song { display: flex; align-items: center; gap: 13px; min-width: 0; }
.pb-cover { width: 54px; height: 54px; border-radius: 50%; object-fit: cover; flex-shrink: 0;
  border: 3px solid rgba(255,255,255,.22); box-shadow: 0 10px 24px rgba(0,0,0,.45); }
.pb-cover.spinning { animation: vinyl-spin 9s linear infinite; }
.pb-cover--ph { display: flex; align-items: center; justify-content: center; font-size: 24px;
  background: linear-gradient(135deg, #5b6cff, #a855f7, #ff9a62); }
.pb-meta { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.pb-name { font-weight: 800; font-size: 15.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pb-artist { font-size: 12.5px; color: rgba(255,255,255,.68); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.pb-center { text-align: center; }
.pb-controls { display: flex; align-items: center; gap: 10px; justify-content: center; }
.pb-btn { border: 1px solid rgba(255,255,255,.2); cursor: pointer; width: 44px; height: 44px; border-radius: 50%;
  font-size: 16px; color: #fff; background: rgba(255,255,255,.12); backdrop-filter: blur(8px); transition: all .2s ease; }
.pb-btn:hover { background: rgba(255,255,255,.26); transform: translateY(-2px); }
.pb-btn.on { background: linear-gradient(135deg, #5b6cff, #a855f7); border-color: transparent; }
.pb-btn.play { width: 60px; height: 60px; font-size: 23px; border: none;
  background: linear-gradient(135deg, #5b6cff, #a855f7 60%, #ff9a62 140%); box-shadow: 0 16px 36px rgba(168,85,247,.55); }
.pb-btn.small { width: 38px; height: 38px; font-size: 15px; }
.pb-time { margin-top: 6px; font-size: 12px; color: rgba(255,255,255,.68);
  font-family: 'JetBrains Mono', Consolas, monospace; }
.pb-volume { display: flex; align-items: center; gap: 10px; justify-content: flex-end; }
.vol { width: 110px; accent-color: #a855f7; cursor: pointer; }

.music-skeleton { padding: 6px 0; }
.music-skeleton .sk-row { height: 54px; border-radius: 14px; margin-bottom: 10px;
  background: linear-gradient(90deg, rgba(255,255,255,.07) 25%, rgba(255,255,255,.16) 50%, rgba(255,255,255,.07) 75%);
  background-size: 200% 100%; animation: sk-shine 1.4s infinite; }
@keyframes sk-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.empty-tip { color: rgba(255,255,255,.7); text-align: center; padding: 30px 0; }

@media (max-width: 1180px) { .app { grid-template-columns: 190px minmax(0, 1fr); } .app-now { display: none; } }
@media (max-width: 820px) {
  .music-page { padding: 20px 12px 16px; border-radius: 20px; }
  .music-head { margin-bottom: 16px; }
  .music-head__title { font-size: 28px; }
  .music-head__desc { font-size: 13.5px; line-height: 1.7; }
  .music-head__desc span { display: block; }
  .app { grid-template-columns: 1fr; gap: 12px; }
  .app-side { position: static; max-height: none; padding: 12px 10px 6px; overflow: hidden; }
  .app-side__group { margin: 4px 8px 6px; }
  .app-side__row { display: flex; overflow-x: auto; padding: 2px 4px 6px; scrollbar-width: none; -webkit-overflow-scrolling: touch; }
  .app-side__row::-webkit-scrollbar { display: none; }
  .app-side__item { flex-shrink: 0; }
  .app-side__item { display: inline-flex; width: auto; padding: 8px 15px; min-height: 40px; margin: 0 6px 8px 0;
    background: rgba(255,255,255,.09); border-radius: 999px; font-size: 14px; }
  .app-side__item:hover { transform: none; }
  .app-side__count { display: none; }
  .app-main { padding: 16px 14px; min-height: 0; }
  .list-head { flex-direction: row; align-items: center; gap: 16px; margin-bottom: 14px; text-align: left; }
  .list-head__meta { min-width: 0; flex: 1; }
  .list-head__cover { width: 84px; height: 84px; border-radius: 16px; }
  .list-head__cover--ph { font-size: 34px; }
  .list-head__name { font-size: 24px; }
  .list-head__sub { margin-bottom: 10px; }
  .list-head__actions { gap: 9px; }
  .play-all { padding: 10px 20px; min-height: 42px; font-size: 14px; }
  .song-search { width: 216px; padding: 10px 15px; font-size: 15px; }
  .col-artist, .col-album { display: none; }
  .song-table__head, .song-row { grid-template-columns: 30px minmax(0, 1fr) 46px; gap: 10px; padding: 9px 8px; }
  .song-list { max-height: 520px; }
  .song-cover { width: 44px; height: 44px; }
  .song-sub { display: block; font-size: 12.5px; color: rgba(255,255,255,.6);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .app-now { display: block; position: static; padding: 22px 16px 14px; }
  .vinyl { width: 156px; height: 156px; }
  .vinyl-cover { width: 88px; height: 88px; }
  .now-title { font-size: 18px; margin-top: 14px; }
  .lyrics { height: 216px; }
  .player-bar-wrap { bottom: 10px; padding: 14px 14px 2px; border-radius: 20px; }
  .pb { grid-template-columns: 1fr; gap: 6px; padding: 10px 0 10px; }
  .pb-song { justify-content: flex-start; }
  .pb-cover { width: 46px; height: 46px; }
  .pb-controls { gap: 8px; }
  .pb-btn { width: 42px; height: 42px; }
  .pb-btn.play { width: 54px; height: 54px; font-size: 20px; }
  .pb-volume { display: none; }
}

/* ===== 安知鱼音乐页风格 ===== */
.music-page { background: rgb(13,13,13); padding: 26px clamp(18px, 4vw, 64px) 120px; }
.music-bg { filter: blur(63px); opacity: .55; inset: -50%; width: 200%; height: 200%; }
.music-veil { background: linear-gradient(180deg, rgba(13,13,13,.78), rgba(13,13,13,.88)); }
.music-head__title { font-size: clamp(26px, 3vw, 34px); }
.app { grid-template-columns: 190px minmax(0, 1.35fr) minmax(300px, 1fr); gap: 28px; }
.app-side, .app-main, .app-now { background: transparent; border: none; box-shadow: none; backdrop-filter: none; border-radius: 0; }
.app-side { padding: 8px 0; }
.app-main { padding: 0; }
.list-head__cover { width: 96px; height: 96px; border-radius: 12px; }
.list-head__name { font-size: clamp(24px, 2.6vw, 32px); }
.song-table__head { border-bottom: 1px solid rgba(255,255,255,.18); }
.song-row { border-radius: 6px; padding: 13px 15px; }
.song-row:nth-child(even) { background: transparent; }
.song-row:hover { background: rgba(255,255,255,.2); }
.song-row.active { background: rgba(255,255,255,.2); padding: 20px 15px; }
.song-row.active .song-name { font-weight: 900; }
.song-cover { display: none; }
.app-now { padding: 10px 0 0; }
.vinyl { width: 180px; height: 180px; border-radius: 12px; background: transparent; box-shadow: 0 24px 50px rgba(0,0,0,.55); }
.vinyl.spinning { animation: none; }
.vinyl-cover { width: 180px; height: 180px; border-radius: 12px; border: none; }
.vinyl-hole { display: none; }
.now-title { font-size: 2rem; font-weight: 700; margin-top: 22px; }
.now-artist { font-size: 1.35rem; font-weight: 700; color: rgba(255,255,255,.85); }
.lyrics { height: 340px; margin-top: 22px; mask-image: linear-gradient(180deg, #000 72%, transparent); }
.lyric-line { font-size: 19px; line-height: 1.9; color: rgba(255,255,255,.92); padding: 8px 4px; }
.lyric-line.active { font-size: 21px; background: none; -webkit-background-clip: initial; color: #fff; }
.player-bar-wrap { position: fixed; left: 50%; transform: translateX(-50%); bottom: 34px; width: min(1500px, calc(100vw - 48px));
  background: rgba(13,13,13,.55); border-radius: 18px; border: 1px solid rgba(255,255,255,.14);
  box-shadow: 0 24px 54px rgba(0,0,0,.5); backdrop-filter: blur(20px) saturate(160%); padding: 16px 22px 6px; margin: 0; z-index: 20; }
.pb-progress { height: 6px; background: rgba(255,255,255,.28); }
.pb-progress__fill { background: #fff; }
.pb-progress__fill::after { width: 20px; height: 20px; right: -10px; }
.pb { padding: 12px 0 8px; }
.pb-btn { background: transparent; border: none; font-size: 20px; width: 48px; height: 48px; opacity: .85; }
.pb-btn:hover { background: transparent; opacity: 1; transform: scale(1.12); }
.pb-btn.play { background: transparent; box-shadow: none; font-size: 30px; width: 56px; height: 56px; }
.pb-btn.on { background: rgba(255,255,255,.22); }
.float-btns { position: fixed; right: 4vw; bottom: 130px; display: flex; flex-direction: column; gap: 16px; z-index: 21; }
.float-btn { width: 50px; height: 50px; border-radius: 50%; border: none; cursor: pointer; font-size: 20px; color: #fff;
  background: rgba(255,255,255,.22); backdrop-filter: saturate(180%) blur(20px); transition: all .2s ease; }
.float-btn:hover { background: rgba(255,255,255,.4); transform: scale(1.08); }
@media (max-width: 1180px) { .app { grid-template-columns: 170px minmax(0,1fr); } .app-now { display: none; } }
@media (max-width: 820px) {
  .music-page { padding: 20px 16px 170px; border-radius: 0; }
  .app { grid-template-columns: 1fr; gap: 18px; }
  .app-now { display: block; order: -1; }
  .vinyl, .vinyl-cover { width: 150px; height: 150px; }
  .now-title { font-size: 1.6rem; } .now-artist { font-size: 1.1rem; }
  .lyrics { height: 200px; } .lyric-line { font-size: 16px; } .lyric-line.active { font-size: 18px; color: #7ee2b8; }
  .player-bar-wrap { bottom: 18px; width: calc(100vw - 32px); }
  .float-btns { right: 16px; bottom: 190px; }
  .song-row.active { background: #33a673; padding: 14px 15px; }
}

/* ===== 音乐馆打磨：歌词不切 / 播放栏呼吸 / 列表状态 / 图标统一 ===== */
.ic { width: 22px; height: 22px; display: block; }
.pb-btn, .float-btn { display: inline-flex; align-items: center; justify-content: center; color: #fff; }
.pb-btn.play .ic { width: 30px; height: 30px; }
.pb-btn.small .ic, .float-btn .ic { width: 20px; height: 20px; }
.play-all { display: inline-flex; align-items: center; gap: 8px; }
.play-all .ic { width: 16px; height: 16px; }
.lyrics { height: 360px; padding: 150px 6px; box-sizing: border-box;
  mask-image: linear-gradient(180deg, transparent, #000 14%, #000 86%, transparent); }
.lyric-line { opacity: .55; transform-origin: center; }
.lyric-line.active { opacity: 1; text-shadow: 0 4px 24px rgba(255,179,138,.45); }
.player-bar-wrap { padding: 20px 26px 10px; border-radius: 24px; }
.pb { gap: 28px; padding: 16px 0 12px; }
.pb-controls { gap: 14px; }
.pb-btn { border-radius: 50%; }
.pb-btn:hover { background: rgba(255,255,255,.14); transform: translateY(-2px); }
.pb-btn.play:hover { background: rgba(255,255,255,.16); }
.pb-progress { height: 7px; margin: 0 4px; }
.song-row { position: relative; transition: background .18s ease, transform .18s ease, padding .18s ease; }
.song-row:hover { transform: translateX(4px); background: rgba(255,255,255,.14); }
.song-row.active { background: linear-gradient(90deg, rgba(91,108,255,.42), rgba(255,154,98,.20)); }
.song-row.active::before { content: ''; position: absolute; left: 0; top: 18%; height: 64%; width: 4px;
  border-radius: 4px; background: linear-gradient(180deg, #8a5cf6, #ff9a62); }
.song-row.active .song-name { color: #ffb38a; }
.vinyl { box-shadow: 0 30px 70px rgba(0,0,0,.65), 0 0 80px rgba(138,92,246,.45); }
.list-head__cover { box-shadow: 0 24px 50px rgba(0,0,0,.55), 0 0 44px rgba(138,92,246,.35); }
@media (max-width: 820px) {
  .lyrics { height: 230px; padding: 86px 4px; }
  .player-bar-wrap { padding: 16px 16px 6px; }
  .pb { gap: 10px; }
  .song-row:hover { transform: none; }
}
.float-btns { bottom: 168px; }
.play-all span { display: inline-flex; }
@media (max-width: 820px) { .float-btns { bottom: 210px; }
}

/* ===== 播放栏按钮统一 + 音量（整体缩小一档） ===== */
.pb-controls { align-items: center; gap: 6px; }
.pb-btn { width: 38px; height: 38px; flex: none; }
.pb-btn .ic { width: 19px; height: 19px; }
.pb-btn.play { width: 44px; height: 44px; }
.pb-btn.play .ic { width: 22px; height: 22px; }
.pb-btn.small { width: 34px; height: 34px; }
.pb-btn.small .ic { width: 18px; height: 18px; }
.float-btns { gap: 10px; }
.float-btn { width: 40px; height: 40px; }
.float-btn .ic { width: 19px; height: 19px; }
.pb { padding: 10px 0 8px; }
.pb-cover { width: 46px; height: 46px; }
@media (max-width: 820px) {
  .pb-btn { width: 36px; height: 36px; }
  .pb-btn .ic { width: 18px; height: 18px; }
  .pb-btn.play { width: 42px; height: 42px; }
  .pb-btn.play .ic { width: 21px; height: 21px; }
  .float-btn { width: 38px; height: 38px; }
}

.player-bar-wrap { left: 0; right: 0; transform: none; bottom: 0; width: 100%;
  border-radius: 0; border-left: none; border-right: none; border-bottom: none;
  padding: 14px 28px 10px; box-sizing: border-box; }
.float-btns { bottom: 150px; }
@media (max-width: 820px) {
  .player-bar-wrap { bottom: 0; width: 100%; padding: 12px 16px 8px; }
  .float-btns { bottom: 190px; }
}

/* ===== 沉浸式模式 ===== */
.music-page.immersive .music-head,
.music-page.immersive .app-side,
.music-page.immersive .app-main,
.music-page.immersive .float-btns { display: none; }
.music-page.immersive .app { grid-template-columns: 1fr; justify-items: center; }
.music-page.immersive .app-now { display: block; position: static; width: min(880px, 100%); padding-top: 4vh; }
.music-page.immersive .vinyl, .music-page.immersive .vinyl-cover { width: min(340px, 62vw); height: min(340px, 62vw); border-radius: 50%; }
.music-page.immersive .now-title { font-size: 2.4rem; }
.music-page.immersive .lyrics { height: 38vh; }
.music-page.immersive .music-bg { filter: blur(60px) saturate(160%); opacity: .75; }
@media (max-width: 820px) {
  .music-page.immersive .vinyl, .music-page.immersive .vinyl-cover { width: 220px; height: 220px; }
  .music-page.immersive .lyrics { height: 34vh; }
}

/* ===== 按钮再缩小（用户 2026-12-24：还是太大） ===== */
.pb-btn { width: 32px; height: 32px; }
.pb-btn .ic { width: 16px; height: 16px; stroke-width: 1.6; }
.pb-btn.play { width: 38px; height: 38px; }
.pb-btn.play .ic { width: 19px; height: 19px; }
.pb-btn.small { width: 28px; height: 28px; }
.pb-btn.small .ic { width: 15px; height: 15px; }
.float-btn { width: 34px; height: 34px; }
.float-btn .ic { width: 16px; height: 16px; stroke-width: 1.6; }
.pb-controls { gap: 4px; }
.song-search { width: 224px; }
.search-online { white-space: nowrap; border: 1px solid rgba(255,255,255,.35); cursor: pointer; padding: 10px 18px; border-radius: 999px;
  color: #fff; font-size: 14px; font-weight: 800; background: rgba(255,255,255,.14); transition: all .2s ease; }
.search-online:hover:not(:disabled) { background: rgba(255,255,255,.28); }
.search-online:disabled { opacity: .45; cursor: default; }
@media (max-width: 820px) {
  .pb-btn { width: 32px; height: 32px; } .pb-btn.play { width: 38px; height: 38px; }
  .float-btn { width: 34px; height: 34px; }
}

/* ===== 搜索分页 + 布局打磨 + 按钮再缩小（2026-12-24 用户反馈） ===== */
.app { grid-template-columns: 176px minmax(0, 1.55fr) minmax(300px, .95fr); gap: 24px; }
.list-head { gap: 18px; margin-bottom: 14px; align-items: center; }
.list-head__cover { width: 84px; height: 84px; border-radius: 14px; }
.list-head__name { font-size: clamp(22px, 2.2vw, 28px); }
.list-head__sub { margin-bottom: 10px; }
.song-table__head { padding: 8px 14px; position: sticky; top: 0; background: rgba(13,13,13,.72); backdrop-filter: blur(10px); z-index: 2; }
.song-row { padding: 10px 14px; font-size: 14px; }
.song-row.active { padding: 13px 14px; }
.song-list { max-height: 560px; }
.vinyl, .vinyl-cover { width: 164px; height: 164px; }
.now-title { font-size: 1.55rem; margin-top: 16px; }
.now-artist { font-size: 1.05rem; }
.lyrics { height: 320px; padding: 130px 6px; }
.lyric-line { font-size: 17px; line-height: 1.8; }
.lyric-line.active { font-size: 19px; }
.song-list .empty-tip { background: transparent !important; border: none !important; box-shadow: none !important; color: rgba(255,255,255,.7) !important; }
.search-pager { display: flex; align-items: center; justify-content: center; gap: 14px; padding: 16px 0 6px; }
.search-pager--top { justify-content: flex-end; padding: 0 0 10px; }
.pager-btn { border: 1px solid rgba(255,255,255,.3); cursor: pointer; padding: 7px 18px; border-radius: 999px;
  color: #fff; font-size: 13.5px; font-weight: 700; background: rgba(255,255,255,.10); transition: all .2s ease; }
.pager-btn:hover:not(:disabled) { background: rgba(255,255,255,.24); }
.pager-btn:disabled { opacity: .35; cursor: default; }
.pager-info { font-size: 13px; color: rgba(255,255,255,.65); font-family: 'JetBrains Mono', Consolas, monospace; }
.pb-btn { width: 28px; height: 28px; }
.pb-btn .ic { width: 14px; height: 14px; }
.pb-btn.play { width: 34px; height: 34px; }
.pb-btn.play .ic { width: 17px; height: 17px; }
.pb-btn.small { width: 25px; height: 25px; }
.pb-btn.small .ic { width: 13px; height: 13px; }
.float-btn { width: 30px; height: 30px; }
.float-btn .ic { width: 14px; height: 14px; }
.pb-cover { width: 40px; height: 40px; }
.player-bar-wrap { padding: 12px 24px 8px; }
@media (max-width: 1180px) { .app { grid-template-columns: 164px minmax(0,1fr); } }
@media (max-width: 820px) {
  .app { grid-template-columns: 1fr; }
  .list-head__cover { width: 72px; height: 72px; }
  .vinyl, .vinyl-cover { width: 140px; height: 140px; }
  .lyrics { height: 210px; padding: 80px 4px; }
  .pb-btn { width: 28px; height: 28px; } .pb-btn.play { width: 34px; height: 34px; }
  .float-btn { width: 30px; height: 30px; }
  .song-list .empty-tip { background: transparent !important; border: none !important; box-shadow: none !important; color: rgba(255,255,255,.7) !important; }
.search-pager { gap: 10px; }
}
/* 播放栏按钮统一：无圆底，选中态只变色 */
.pb-btn, .pb-btn.on, .pb-btn.play { background: transparent; border: none; box-shadow: none; }
.pb-btn.on { color: #ff9a62; opacity: 1; }
.pb-btn:hover, .pb-btn.play:hover { background: rgba(255,255,255,.12); }
/* 榜单/歌手 tab 卡片 + 频谱 */
.side-tabs { display: flex; gap: 6px; margin-bottom: 12px; }
.side-tab { flex: 1; border: 1px solid rgba(255,255,255,.22); background: rgba(255,255,255,.07); color: rgba(255,255,255,.8);
  padding: 8px 0; border-radius: 999px; cursor: pointer; font-size: 13.5px; font-weight: 800; transition: all .2s ease; }
.side-tab.active { background: linear-gradient(135deg, #5b6cff, #a855f7, #ff9a62); color: #fff; border-color: transparent; }
.side-cards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; max-height: 560px; overflow-y: auto; scrollbar-width: thin; padding-right: 2px; }
.side-card { display: flex; flex-direction: column; align-items: center; gap: 5px; padding: 12px 6px 10px; cursor: pointer;
  border: 1px solid rgba(255,255,255,.14); border-radius: 16px; background: rgba(255,255,255,.06); color: #fff; transition: all .2s ease; }
.side-card:hover { background: rgba(255,255,255,.14); transform: translateY(-2px); }
.side-card.active { border-color: rgba(168,85,247,.8); background: linear-gradient(160deg, rgba(91,108,255,.35), rgba(255,154,98,.25)); }
.side-card__cover { width: 52px; height: 52px; border-radius: 12px; object-fit: cover; }
.side-card__cover--ph { display: flex; align-items: center; justify-content: center; font-size: 24px; background: rgba(255,255,255,.1); }
.side-card__name { font-size: 13.5px; font-weight: 800; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.side-card__count { font-size: 11.5px; color: rgba(255,255,255,.55); }
.viz { width: 100%; height: 54px; margin-top: 14px; display: block; }
.music-page.immersive .viz { height: 84px; }
@media (max-width: 820px) {
  .side-cards { grid-template-columns: repeat(4, 1fr); max-height: none; }
  .app { grid-template-columns: minmax(0, 1fr); }
  .app-side { order: 0; } .app-main { order: 1; } .app-now { order: 2; }
  .music-inner { padding-left: 14px; padding-right: 14px; max-width: 100vw; box-sizing: border-box; }
  .side-card__cover { width: 40px; height: 40px; }
  .list-head__actions { flex-wrap: wrap; }
  .song-search { width: 150px; }
}

/* ===== 黑胶唱片 + 沉浸式左右分栏 + 朦胧歌词（2026-12-24 用户要求） ===== */
.now-left { display: contents; }
.vinyl-wrap { position: relative; width: fit-content; margin: 0 auto; }
.vinyl { border-radius: 50%; display: flex; align-items: center; justify-content: center;
  background:
    radial-gradient(circle at 32% 30%, rgba(255,255,255,.20), transparent 42%),
    repeating-radial-gradient(circle, #17171c 0 2px, #23232b 2px 4px, #101014 4px 6px);
  box-shadow: 0 30px 70px rgba(0,0,0,.7), 0 0 80px rgba(138,92,246,.35), inset 0 0 0 2px rgba(255,255,255,.08), inset 0 0 46px rgba(0,0,0,.8); }
.vinyl.spinning { animation: vinyl-spin 7s linear infinite; }
.vinyl-cover { width: 44%; height: 44%; border-radius: 50%; object-fit: cover;
  border: 3px solid rgba(255,255,255,.28); box-shadow: 0 0 0 6px rgba(0,0,0,.55), 0 6px 18px rgba(0,0,0,.6); }
.vinyl-hole { display: block; position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%);
  width: 14px; height: 14px; border-radius: 50%; background: #0b0f1e; border: 3px solid rgba(255,255,255,.5); z-index: 2; }
.tonearm { position: absolute; top: -4%; right: -7%; width: 46%; height: 62%; pointer-events: none; z-index: 3;
  transform-origin: 88% 8%; transform: rotate(-24deg); transition: transform 1.1s cubic-bezier(.34,1.3,.5,1); }
.tonearm.on { transform: rotate(4deg); }
.tonearm-pivot { position: absolute; top: 0; right: 0; width: 30px; height: 30px; border-radius: 50%;
  background: radial-gradient(circle at 35% 32%, #f4f4f8, #9a9aa8 55%, #55555f);
  box-shadow: 0 6px 16px rgba(0,0,0,.6), inset 0 0 0 5px rgba(0,0,0,.18); }
.tonearm-arm { position: absolute; top: 13px; right: 13px; width: 5px; height: 88%; border-radius: 4px;
  background: linear-gradient(90deg, #d9d9e2, #8b8b98 60%, #c9c9d4); transform-origin: top center; transform: rotate(24deg);
  box-shadow: 3px 4px 10px rgba(0,0,0,.45); }
.tonearm-head { position: absolute; bottom: 0; left: 6%; width: 13px; height: 30px; border-radius: 4px;
  background: linear-gradient(160deg, #ff9a62, #a855f7); transform: rotate(24deg); box-shadow: 0 6px 14px rgba(0,0,0,.55); }

/* 歌词通透朦胧：毛玻璃底 + 当前行发光 + 上下渐隐模糊 */
.lyrics { border-radius: 20px; background: linear-gradient(160deg, rgba(255,255,255,.10), rgba(255,255,255,.03));
  border: 1px solid rgba(255,255,255,.14); backdrop-filter: blur(16px) saturate(150%);
  mask-image: linear-gradient(180deg, transparent, #000 16%, #000 84%, transparent);
  -webkit-mask-image: linear-gradient(180deg, transparent, #000 16%, #000 84%, transparent); }
.lyric-line { filter: blur(.6px); opacity: .42; transition: all .45s ease; }
.lyric-line.active { filter: none; opacity: 1; color: #fff;
  text-shadow: 0 0 18px rgba(255,179,138,.95), 0 0 42px rgba(168,85,247,.75), 0 2px 10px rgba(0,0,0,.5); }

/* 沉浸式：唱片左 / 歌词右 */
.music-page.immersive .app { grid-template-columns: 1fr; justify-items: stretch; }
.music-page.immersive .app-now { display: grid; grid-template-columns: minmax(320px, .9fr) minmax(0, 1.1fr);
  gap: clamp(28px, 5vw, 72px); align-items: center; width: min(1240px, 100%); margin: 0 auto; padding: 3vh 0 0; }
.music-page.immersive .now-left { display: flex; flex-direction: column; align-items: center; text-align: center; }
.music-page.immersive .vinyl-wrap { margin: 0; }
.music-page.immersive .vinyl { width: min(400px, 34vw); height: min(400px, 34vw); }
.music-page.immersive .viz { width: min(400px, 34vw); }
.music-page.immersive .lyrics { height: 62vh; margin-top: 0; padding: 26vh 28px; text-align: left; }
.music-page.immersive .lyric-line { font-size: 21px; line-height: 2; }
.music-page.immersive .lyric-line.active { font-size: 25px; }
@media (max-width: 820px) {
  .music-page.immersive .app-now { grid-template-columns: 1fr; gap: 18px; padding-top: 1vh; }
  .music-page.immersive .vinyl { width: min(240px, 62vw); height: min(240px, 62vw); }
  .music-page.immersive .viz { width: min(240px, 62vw); }
  .music-page.immersive .lyrics { height: 36vh; padding: 13vh 16px; text-align: center; }
  .music-page.immersive .lyric-line { font-size: 17px; }
  .music-page.immersive .lyric-line.active { font-size: 19px; }
  .tonearm-pivot { width: 22px; height: 22px; }
}

/* 唱针 SVG + 中心封面兜底 + 布局重排（左宽右实） */
.tonearm { top: -6%; right: -4%; width: 38%; height: 72%; transform-origin: 84% 11%; transform: rotate(-20deg); }
.tonearm.on { transform: rotate(2deg); }
.vinyl-cover { background: linear-gradient(145deg, #5b6cff, #a855f7 55%, #ff9a62); }
.app { grid-template-columns: 248px minmax(0, 1fr) 330px; gap: 20px; }
.side-card__cover { width: 64px; height: 64px; }
.app-now { min-height: 0; }
@media (max-width: 1180px) { .app { grid-template-columns: 220px minmax(0,1fr); } }
@media (max-width: 820px) { .app { grid-template-columns: minmax(0,1fr); } .side-card__cover { width: 44px; height: 44px; } }

/* 播放列表 */
.song-row { cursor: pointer; }
.row-add { flex: none; width: 26px; height: 26px; border-radius: 50%; border: 1px solid rgba(255,255,255,.35);
  background: rgba(255,255,255,.10); color: #fff; font-size: 16px; line-height: 1; cursor: pointer; transition: all .18s ease; }
.row-add:hover { background: linear-gradient(135deg, #5b6cff, #a855f7, #ff9a62); border-color: transparent; transform: scale(1.12); }
.queue-panel { position: fixed; right: 18px; bottom: 118px; width: min(380px, calc(100vw - 32px)); max-height: 56vh; overflow-y: auto;
  z-index: 30; padding: 16px; border-radius: 20px; color: #fff; scrollbar-width: thin;
  background: linear-gradient(160deg, rgba(91,108,255,.28), rgba(255,154,98,.14)), rgba(12,12,24,.88);
  border: 1px solid rgba(168,140,255,.45); box-shadow: 0 26px 60px rgba(0,0,0,.6); backdrop-filter: blur(18px) saturate(150%); }
.queue-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 10px; }
.queue-head__ops { display: flex; gap: 6px; }
.queue-row { display: flex; align-items: center; gap: 10px; padding: 9px 10px; border-radius: 13px; cursor: grab; }
.queue-row:hover { background: rgba(255,255,255,.10); }
.queue-row.active { background: linear-gradient(90deg, rgba(91,108,255,.45), rgba(255,154,98,.22)); }
.queue-row.active .queue-name { color: #ffb38a; }
.queue-grip { color: rgba(255,255,255,.45); cursor: grab; }
.queue-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; cursor: pointer; }
.queue-name { font-weight: 800; font-size: 14.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.queue-artist { font-size: 12.5px; color: rgba(255,255,255,.6); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.queue-ops { display: flex; gap: 4px; }
.queue-ops button { width: 26px; height: 26px; border-radius: 8px; border: 1px solid rgba(255,255,255,.22);
  background: rgba(255,255,255,.08); color: #fff; cursor: pointer; font-size: 13px; }
.queue-ops button:hover { background: rgba(255,255,255,.22); }
@media (max-width: 820px) { .queue-panel { right: 10px; bottom: 150px; } }

/* 中心封面尺寸修正 + 行内加入钮列 + 统计单独展示 */
.music-page.immersive .vinyl-cover { width: 44%; height: 44%; }
.song-table__head, .song-row { grid-template-columns: 40px minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1.1fr) 52px 34px; }
.queue-head .pager-btn { white-space: nowrap; padding: 6px 12px; }
.queue-head strong { white-space: nowrap; }
.music-stats { display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap; }
.music-stat { display: inline-flex; align-items: baseline; gap: 6px; padding: 7px 16px; border-radius: 999px;
  background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.18); color: rgba(255,255,255,.75);
  font-size: 13px; font-weight: 700; backdrop-filter: blur(10px); }
.music-stat strong { font-size: 19px; font-weight: 900;
  background: linear-gradient(90deg, #a5b0ff, #ffb38a); -webkit-background-clip: text; background-clip: text; color: transparent; }
@media (max-width: 820px) {
  .song-table__head, .song-row { grid-template-columns: 28px minmax(0, 1fr) 44px 32px; }
}

/* ===== 顶层 tab 页（2026-12-24：不再三栏挤） ===== */
.music-inner { width: min(1440px, 100%); margin: 0 auto; }
.music-tabs { display: flex; gap: 8px; margin: 4px 0 22px; padding: 6px; width: fit-content; max-width: 100%;
  border-radius: 999px; background: rgba(255,255,255,.08); border: 1px solid rgba(255,255,255,.16);
  backdrop-filter: blur(16px) saturate(150%); overflow-x: auto; scrollbar-width: none; }
.music-tabs::-webkit-scrollbar { display: none; }
.music-tab { flex: none; display: inline-flex; align-items: center; gap: 7px; border: none; cursor: pointer;
  padding: 10px 22px; border-radius: 999px; background: transparent; color: rgba(255,255,255,.78);
  font-size: 15px; font-weight: 800; transition: all .22s ease; white-space: nowrap; }
.music-tab:hover { background: rgba(255,255,255,.13); color: #fff; }
.music-tab.active { background: linear-gradient(120deg, #5b6cff, #a855f7 55%, #ff9a62); color: #fff;
  box-shadow: 0 12px 28px rgba(168,85,247,.45); }
.music-tab__badge { min-width: 20px; padding: 1px 6px; border-radius: 999px; background: rgba(255,255,255,.24);
  font-size: 12px; line-height: 1.5; text-align: center; }
.app { display: block; }
.tab-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(168px, 1fr)); gap: 14px; margin-bottom: 26px; }
.tab-cards .side-card { padding: 18px 12px 14px; border-radius: 20px; }
.tab-cards .side-card__cover { width: 88px; height: 88px; border-radius: 16px; }
.tab-cards .side-card__name { font-size: 15px; }
.app-main { padding: 24px; border-radius: 24px; min-height: 0;
  background: linear-gradient(160deg, rgba(91,108,255,.14), rgba(255,154,98,.07)), rgba(10,14,30,.42);
  border: 1px solid rgba(168,140,255,.28); backdrop-filter: blur(14px); }
.song-list { max-height: 640px; }
.search-panel { padding: 28px; margin-bottom: 22px; border-radius: 24px;
  background: linear-gradient(160deg, rgba(91,108,255,.16), rgba(255,154,98,.08)), rgba(10,14,30,.42);
  border: 1px solid rgba(168,140,255,.28); backdrop-filter: blur(14px); }
.search-panel .empty-tip, .queue-panel .empty-tip { background: transparent !important; border: none !important; box-shadow: none !important; color: rgba(255,255,255,.68) !important; padding: 22px 0 4px; }
.search-panel__row { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
.song-search--big { width: min(560px, 100%); padding: 14px 24px; font-size: 16px; }
.search-online--big { padding: 13px 30px; font-size: 15px; }
.app-now { display: grid; grid-template-columns: minmax(320px, .9fr) minmax(0, 1.1fr);
  gap: clamp(28px, 5vw, 72px); align-items: center; width: min(1240px, 100%); margin: 0 auto; padding: 2vh 0 0; }
.now-left { display: flex; flex-direction: column; align-items: center; text-align: center; }
.vinyl-wrap { margin: 0; }
.vinyl { width: min(360px, 32vw); height: min(360px, 32vw); }
.viz { width: min(360px, 32vw); }
.app-now .lyrics { height: 56vh; margin-top: 0; padding: 24vh 28px; text-align: left; }
.queue-panel--page { position: static; width: min(860px, 100%); max-height: none; margin: 0 auto; padding: 24px; box-sizing: border-box; }
.queue-panel--page .queue-row { padding: 13px 14px; }
@media (max-width: 820px) {
  .music-tabs { width: 100%; box-sizing: border-box; margin-bottom: 16px; }
  .music-tab { padding: 9px 16px; font-size: 14px; }
  .tab-cards { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-bottom: 18px; }
  .tab-cards .side-card { padding: 12px 6px 10px; border-radius: 16px; }
  .tab-cards .side-card__cover { width: 56px; height: 56px; border-radius: 12px; }
  .tab-cards .side-card__name { font-size: 13px; }
  .app-main { padding: 16px 12px; border-radius: 20px; }
  .search-panel { padding: 18px 14px; }
  .song-search--big { font-size: 16px; }
  .app-now { grid-template-columns: 1fr; gap: 18px; }
  .vinyl { width: min(240px, 62vw); height: min(240px, 62vw); }
  .viz { width: min(240px, 62vw); }
  .app-now .lyrics { height: 38vh; padding: 14vh 16px; text-align: center; }
  .queue-panel--page { padding: 16px 12px; }
}
/* ===== 播放列表紧凑重做（2026-12-24） ===== */
.queue-panel--page { width: min(920px, 100%); padding: 20px 22px; border-radius: 24px; }
.queue-head { margin-bottom: 14px; }
.queue-title { display: inline-flex; align-items: center; gap: 10px; font-size: 18px; font-weight: 900; }
.queue-count { font-size: 12.5px; font-weight: 700; color: rgba(255,255,255,.75);
  background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18);
  padding: 3px 11px; border-radius: 999px; font-variant-numeric: tabular-nums; }
.queue-playall { display: inline-flex; align-items: center; gap: 6px; border: none; cursor: pointer;
  padding: 8px 18px; border-radius: 999px; color: #fff; font-size: 14px; font-weight: 800;
  background: linear-gradient(120deg, #5b6cff, #a855f7 55%, #ff9a62);
  box-shadow: 0 10px 24px rgba(168,85,247,.45); transition: transform .16s, filter .16s; }
.queue-playall .ic { width: 15px; height: 15px; }
.queue-playall:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.1); }
.queue-playall:disabled, .queue-clear:disabled { opacity: .45; cursor: not-allowed; }
.queue-clear { border: 1px solid rgba(255,255,255,.28); background: rgba(255,255,255,.07); color: rgba(255,255,255,.85);
  padding: 8px 16px; border-radius: 999px; font-size: 14px; font-weight: 700; cursor: pointer; transition: all .16s; }
.queue-clear:hover:not(:disabled) { background: rgba(255,107,107,.22); border-color: rgba(255,107,107,.6); color: #ffd7d7; }
.queue-empty { text-align: center; padding: 44px 0 36px; color: rgba(255,255,255,.68); }
.queue-empty__icon { font-size: 44px; display: block; margin-bottom: 12px; opacity: .85; }
.queue-empty p { margin: 0; font-size: 14.5px; }
.queue-list { display: flex; flex-direction: column; gap: 4px; }
.queue-panel--page .queue-row {
  display: grid; grid-template-columns: 24px 46px minmax(0, 1.5fr) minmax(0, 1fr) 52px auto;
  align-items: center; gap: 12px; padding: 8px 12px 8px 8px; border-radius: 16px;
  position: relative; cursor: default;
  transition: background .16s, transform .16s, box-shadow .16s, opacity .16s;
}
.queue-panel--page .queue-row:nth-child(even) { background: rgba(255,255,255,.045); }
.queue-panel--page .queue-row:hover { background: rgba(255,255,255,.13); transform: translateX(3px);
  box-shadow: 0 10px 26px rgba(0,0,0,.35); }
.queue-panel--page .queue-row.active {
  background: linear-gradient(90deg, rgba(91,108,255,.48), rgba(168,85,247,.3) 55%, rgba(255,154,98,.24));
  box-shadow: 0 12px 30px rgba(91,108,255,.35); }
.queue-panel--page .queue-row.active::before { content: ''; position: absolute; left: 0; top: 16%; height: 68%;
  width: 4px; border-radius: 4px; background: linear-gradient(180deg, #8a5cf6, #ff9a62); }
.queue-panel--page .queue-row.dragging { opacity: .45; transform: scale(.99); }
.queue-panel--page .queue-row.drop-target { box-shadow: inset 0 3px 0 #ff9a62; }
.queue-grip { display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,.38);
  cursor: grab; transition: color .16s; }
.queue-grip .ic { width: 18px; height: 18px; }
.queue-row:hover .queue-grip { color: rgba(255,255,255,.9); }
.queue-grip:active { cursor: grabbing; }
.queue-cover { position: relative; width: 46px; height: 46px; border-radius: 12px; overflow: hidden;
  flex: none; cursor: pointer; box-shadow: 0 8px 20px rgba(0,0,0,.42); }
.queue-cover img { width: 100%; height: 100%; object-fit: cover; display: block; }
.queue-cover__ph { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;
  font-size: 20px; background: linear-gradient(145deg, #5b6cff, #a855f7 55%, #ff9a62); }
.queue-cover__play { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;
  background: rgba(10,10,26,.52); color: #fff; opacity: 0; transition: opacity .16s; }
.queue-cover__play .ic { width: 20px; height: 20px; }
.queue-row:hover .queue-cover__play { opacity: 1; }
.queue-eq { position: absolute; inset: 0; display: flex; align-items: flex-end; justify-content: center;
  gap: 3px; padding-bottom: 9px; background: rgba(10,10,26,.45); }
.queue-eq i { width: 4px; border-radius: 3px; background: linear-gradient(180deg, #ffb38a, #a855f7);
  animation: queue-eq-bounce .9s ease-in-out infinite; }
.queue-eq i:nth-child(1) { height: 14px; } .queue-eq i:nth-child(2) { height: 22px; animation-delay: .18s; }
.queue-eq i:nth-child(3) { height: 11px; animation-delay: .36s; }
@keyframes queue-eq-bounce { 0%, 100% { transform: scaleY(.45); } 50% { transform: scaleY(1); } }
.queue-meta { gap: 2px; }
.queue-name { font-size: 15px; line-height: 1.35; }
.queue-artist { font-size: 12.5px; line-height: 1.35; }
.queue-album { font-size: 13px; color: rgba(255,255,255,.55); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.queue-dur { font-size: 13px; color: rgba(255,255,255,.62); text-align: right;
  font-variant-numeric: tabular-nums; font-family: 'JetBrains Mono', Consolas, monospace; }
.queue-panel--page .queue-ops { gap: 5px; opacity: 0; transform: translateX(4px); transition: opacity .16s, transform .16s; }
.queue-panel--page .queue-row:hover .queue-ops,
.queue-panel--page .queue-row.active .queue-ops { opacity: 1; transform: none; }
.queue-panel--page .queue-ops button { width: 29px; height: 29px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  border: 1px solid rgba(255,255,255,.26); background: rgba(255,255,255,.09); color: #fff;
  cursor: pointer; transition: all .15s; }
.queue-panel--page .queue-ops button .ic { width: 15px; height: 15px; }
.queue-panel--page .queue-ops button:hover:not(:disabled) {
  background: linear-gradient(135deg, #5b6cff, #a855f7); border-color: transparent; transform: scale(1.1); }
.queue-panel--page .queue-ops button.queue-remove:hover {
  background: linear-gradient(135deg, #ef4444, #f97316); }
.queue-panel--page .queue-ops button:disabled { opacity: .32; cursor: not-allowed; }
@media (max-width: 820px) {
  .queue-panel--page { padding: 16px 12px; }
  .queue-head { flex-wrap: wrap; }
  .queue-head__ops { margin-left: auto; }
  .queue-playall, .queue-clear { white-space: nowrap; flex: none; padding: 7px 14px; font-size: 13px; }
  .queue-panel--page .queue-ops button:not(.queue-remove) { display: none; }
  .queue-panel--page .queue-ops button { width: 27px; height: 27px; }
  .queue-panel--page .queue-row { grid-template-columns: 20px 44px minmax(0, 1fr) 46px auto; gap: 9px; padding: 7px 8px 7px 4px; }
  .queue-album { display: none; }
  .queue-cover { width: 44px; height: 44px; }
  .queue-panel--page .queue-ops { opacity: .85; transform: none; }
  .queue-panel--page .queue-row:hover { transform: none; }
  .queue-title { font-size: 16px; }
}
</style>
