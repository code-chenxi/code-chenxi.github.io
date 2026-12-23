<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { t } from '../i18n.js'

// 听歌页：网易云热歌榜（构建时抓取 music.json），播放走官方外链
const playlists = ref([])
const activeList = ref(0)
const page = ref(1)
const PAGE_SIZE = 10
const tracks = computed(() => playlists.value[activeList.value]?.tracks || [])
const pageCount = computed(() => Math.max(1, Math.ceil(tracks.value.length / PAGE_SIZE)))
const pageTracks = computed(() => tracks.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
function setList(i) { activeList.value = i; page.value = 1; current.value = -1; playing.value = false; audio.value?.pause() }
function goto(p) { page.value = Math.min(pageCount.value, Math.max(1, p)) }
const state = ref('loading')
const current = ref(-1)
const playing = ref(false)
const progress = ref(0)
const duration = ref(0)
const audio = ref(null)

const cur = computed(() => tracks.value[current.value] || null)
const fmt = (s) => {
  if (!isFinite(s) || s < 0) return '0:00'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
}

onMounted(async () => {
  try {
    const r = await fetch('/music.json')
    const data = await r.json()
    playlists.value = data.playlists || (data.list ? [{ name: '热歌榜', tracks: data.list }] : [])
    state.value = playlists.value.length ? 'ok' : 'empty'
  } catch { state.value = 'empty' }
})
onUnmounted(() => { audio.value?.pause() })

function play(i) {
  if (current.value === i) { toggle(); return }
  current.value = i
  progress.value = 0
  const a = audio.value
  a.src = `https://music.163.com/song/media/outer/url?id=${tracks.value[i].id}.mp3`
  a.play().then(() => { playing.value = true }).catch(() => { playing.value = false })
}
function toggle() {
  const a = audio.value
  if (!a || current.value < 0) { if (tracks.value.length) play(0); return }
  if (a.paused) { a.play(); playing.value = true } else { a.pause(); playing.value = false }
}
function step(d) {
  if (!tracks.value.length) return
  play((current.value + d + tracks.value.length) % tracks.value.length)
}
function seek(e) {
  const a = audio.value
  if (!a || !duration.value) return
  const rect = e.currentTarget.getBoundingClientRect()
  a.currentTime = ((e.clientX - rect.left) / rect.width) * duration.value
}
</script>

<template>
  <div>
    <div class="page-hero">
      <h1 class="page-hero__title">🎵 {{ t('music') }}</h1>
      <p class="page-hero__desc">{{ t('musicDesc') }}</p>
    </div>

    <div class="player-card">
      <div class="player-cover" :class="{ spinning: playing }">
        <img v-if="cur?.cover" :src="cur.cover" alt="" />
        <span v-else>🎵</span>
      </div>
      <div class="player-main">
        <div class="player-title">{{ cur ? cur.name : t('musicPick') }}</div>
        <div class="player-artist">{{ cur ? `${cur.artist} · ${cur.album}` : t('musicDesc') }}</div>
        <div class="player-bar" @click="seek">
          <div class="player-bar__fill" :style="{ width: duration ? (progress / duration * 100) + '%' : '0%' }"></div>
        </div>
        <div class="player-time"><span>{{ fmt(progress) }}</span><span>{{ fmt(duration) }}</span></div>
        <div class="player-controls">
          <button class="player-btn" @click="step(-1)" title="prev">⏮</button>
          <button class="player-btn play" @click="toggle">{{ playing ? '⏸' : '▶' }}</button>
          <button class="player-btn" @click="step(1)" title="next">⏭</button>
        </div>
      </div>
    </div>

    <div class="news-filters">
      <button v-for="(pl, i) in playlists" :key="pl.name" class="news-filter" :class="{ active: i === activeList }" @click="setList(i)">{{ pl.name }}</button>
    </div>
    <div class="list-card">
      <p v-if="state === 'loading'" class="empty-tip">{{ t('loading') }}</p>
      <p v-else-if="state === 'empty'" class="empty-tip">{{ t('musicEmpty') }}</p>
      <button v-for="(tr, i) in pageTracks" :key="tr.id" class="track-row"  :class="{ active: (page - 1) * PAGE_SIZE + i === current }" @click="play((page - 1) * PAGE_SIZE + i)">
        <span class="rank" :class="'rank--' + (i + 1)">{{ (page - 1) * PAGE_SIZE + i === current && playing ? '♪' : (page - 1) * PAGE_SIZE + i + 1 }}</span>
        <img v-if="tr.cover" class="track-cover" :src="tr.cover" alt="" loading="lazy" />
        <span class="track-main">
          <span class="track-name">{{ tr.name }}</span>
          <span class="track-artist">{{ tr.artist }} · {{ tr.album }}</span>
        </span>
        <span class="track-play">{{ (page - 1) * PAGE_SIZE + i === current && playing ? '⏸' : '▶' }}</span>
      </button>
    </div>
    <div v-if="pageCount > 1" class="pagination">
      <button class="page-btn" :disabled="page === 1" @click="goto(page - 1)">‹</button>
      <button v-for="p in pageCount" :key="p" class="page-btn" :class="{ active: p === page }" @click="goto(p)">{{ p }}</button>
      <button class="page-btn" :disabled="page === pageCount" @click="goto(page + 1)">›</button>
    </div>
    <audio ref="audio" @timeupdate="progress = audio.currentTime" @loadedmetadata="duration = audio.duration"
      @ended="step(1)" @pause="playing = false" @play="playing = true"></audio>
  </div>
</template>

<style scoped>
.player-card { display: flex; gap: 26px; align-items: center; padding: 28px; border-radius: 20px; margin-bottom: 18px; color: #fff;
  background: linear-gradient(120deg, rgba(11,30,63,.88), rgba(59,47,110,.82)), url('/cover-bg.jpg') center 60%/cover no-repeat;
  box-shadow: 0 20px 44px rgba(15,23,42,.28); }
.player-cover { flex-shrink: 0; width: 148px; height: 148px; border-radius: 50%; overflow: hidden; display: flex; align-items: center; justify-content: center;
  font-size: 52px; background: rgba(255,255,255,.14); border: 6px solid rgba(255,255,255,.22); box-shadow: 0 16px 36px rgba(0,0,0,.4); }
.player-cover img { width: 100%; height: 100%; object-fit: cover; }
.player-cover.spinning img { animation: disc-spin 14s linear infinite; }
@keyframes disc-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
.player-main { flex: 1; min-width: 0; }
.player-title { font-size: 25px; font-weight: 800; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.player-artist { font-size: 14px; color: rgba(255,255,255,.78); margin-top: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.player-bar { height: 7px; border-radius: 999px; background: rgba(255,255,255,.25); margin-top: 22px; cursor: pointer; overflow: hidden; }
.player-bar__fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #7dd3fc, #a855f7); transition: width .3s linear; }
.player-time { display: flex; justify-content: space-between; font-size: 12px; color: rgba(255,255,255,.7); margin-top: 7px; font-family: 'JetBrains Mono', Consolas, monospace; }
.player-controls { display: flex; align-items: center; gap: 16px; margin-top: 16px; }
.player-btn { border: none; cursor: pointer; width: 46px; height: 46px; border-radius: 50%; font-size: 18px; color: #fff;
  background: rgba(255,255,255,.16); transition: all .2s ease; }
.player-btn:hover { background: rgba(255,255,255,.3); transform: translateY(-2px); }
.player-btn.play { width: 60px; height: 60px; font-size: 23px; background: linear-gradient(135deg, #409eff, #a855f7); box-shadow: 0 14px 32px rgba(99,102,241,.55); }
.track-row { display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; border: none; background: transparent;
  padding: 11px 14px; border-radius: 13px; cursor: pointer; }
.track-row:hover { background: var(--front-hover-bg); }
.track-row.active { background: var(--front-hover-bg); }
.track-row.active .track-name { color: var(--el-color-primary); }
.track-cover { width: 44px; height: 44px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.track-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.track-name { font-size: 15px; font-weight: 700; color: var(--front-text-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track-artist { font-size: 12.5px; color: var(--front-text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track-play { flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 13px; color: var(--front-text-muted); background: var(--front-soft-bg); }
.track-row.active .track-play { color: #fff; background: linear-gradient(135deg, #409eff, #a855f7); }
@media (max-width: 640px) { .player-card { flex-direction: column; text-align: center; } .player-controls { justify-content: center; } }
</style>
