<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { t } from '../i18n.js'

// 沉浸式听歌页：模糊封面背景 + 旋转唱片 + 同步歌词
// 歌单构建时抓取 music.json；播放与歌词走 Meting 接口（网易云外链已 404）
const playlists = ref([])
const activeList = ref(0)
const page = ref(1)
const PAGE_SIZE = 10
const tracks = computed(() => playlists.value[activeList.value]?.tracks || [])
const pageCount = computed(() => Math.max(1, Math.ceil(tracks.value.length / PAGE_SIZE)))
const pageTracks = computed(() => tracks.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
const state = ref('loading')
const current = ref(-1)
const playing = ref(false)
const progress = ref(0)
const duration = ref(0)
const audio = ref(null)
const lyrics = ref([])
const lyricEl = ref(null)
const cur = computed(() => tracks.value[current.value] || null)
const activeLyric = computed(() => {
  let idx = -1
  lyrics.value.forEach((l, i) => { if (progress.value >= l.time) idx = i })
  return idx
})
const fmt = (s) => {
  if (!isFinite(s) || s < 0) return '0:00'
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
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
  lyricEl.value?.querySelector('.lyric-line.active')?.scrollIntoView({ block: 'center', behavior: 'smooth' })
})

async function loadLyrics(id) {
  lyrics.value = []
  try {
    const r = await fetch(`https://api.zxki.cn/api/wyy?server=netease&type=lrc&id=${id}`)
    const text = await r.text()
    lyrics.value = text.split('\n').map((line) => {
      const m = line.match(/\[(\d+):([\d.]+)\](.*)/)
      return m ? { time: +m[1] * 60 + +m[2], text: m[3].trim() } : null
    }).filter((l) => l && l.text)
  } catch { lyrics.value = [] }
}

async function play(i) {
  if (current.value === i) { toggle(); return }
  current.value = i
  progress.value = 0
  const tr = tracks.value[i]
  loadLyrics(tr.id)
  const a = audio.value
  // 酷酷 Meting 整首源，失败回退 injahow
  a.src = `https://api.zxki.cn/api/wyy?server=netease&type=url&id=${tr.id}`
  a.onerror = () => { a.onerror = null; a.src = `https://api.injahow.cn/meting/?server=netease&type=url&id=${tr.id}`; a.play().catch(() => {}) }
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
function setList(i) { activeList.value = i; page.value = 1; current.value = -1; playing.value = false; lyrics.value = []; audio.value?.pause() }
function goto(p) { page.value = Math.min(pageCount.value, Math.max(1, p)) }
</script>

<template>
  <div class="music-page">
    <div class="music-bg" :style="cur?.cover ? { backgroundImage: `url(${cur.cover})` } : {}"></div>
    <div class="music-veil"></div>
    <div class="music-inner">
      <div class="music-head">
        <span class="music-head__eyebrow">MUSIC HALL</span>
        <h1 class="music-head__title">🎵 {{ t('music') }}</h1>
        <p class="music-head__desc">{{ t('musicDesc') }}</p>
      </div>
      <div class="music-stage">
        <div class="vinyl-wrap">
          <div class="vinyl" :class="{ spinning: playing }">
            <img v-if="cur?.cover" class="vinyl-cover" :src="cur.cover" alt="" />
            <span v-else class="vinyl-emoji">🎵</span>
            <span class="vinyl-hole"></span>
          </div>
          <div class="tonearm" :class="{ on: playing }"></div>
        </div>
        <div class="music-info">
          <h2 class="music-title">{{ cur ? cur.name : t('musicPick') }}</h2>
          <p class="music-artist">{{ cur ? `${cur.artist} · ${cur.album}` : t('musicDesc') }}</p>
          <div ref="lyricEl" class="lyrics">
            <p v-if="!cur" class="lyric-line">🎵</p>
            <p v-else-if="!lyrics.length" class="lyric-line">{{ t('lyricLoading') }}</p>
            <p v-for="(l, i) in lyrics" :key="i" class="lyric-line" :class="{ active: i === activeLyric }">{{ l.text }}</p>
          </div>
          <div class="player-bar" @click="seek">
            <div class="player-bar__fill" :style="{ width: duration ? (progress / duration * 100) + '%' : '0%' }"></div>
          </div>
          <div class="player-time"><span>{{ fmt(progress) }}</span><span>{{ fmt(duration) }}</span></div>
          <div class="eq" :class="{ on: playing }" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
          <div class="player-controls">
            <button class="player-btn" @click="step(-1)">⏮</button>
            <button class="player-btn play" @click="toggle">{{ playing ? '⏸' : '▶' }}</button>
            <button class="player-btn" @click="step(1)">⏭</button>
          </div>
        </div>
      </div>

      <div class="player-layout">
        <aside class="player-side">
          <p class="player-side__title">🎧 {{ t('music') }}</p>
          <button v-for="(pl, i) in playlists" :key="pl.name" class="player-side__item" :class="{ active: i === activeList }" @click="setList(i)">
            <span>{{ i === 0 ? '🔥' : '🎤' }} {{ pl.name }}</span><span class="player-side__count">{{ pl.tracks.length }}</span>
          </button>
        </aside>
        <div class="player-main">
      <div class="list-card music-list">
        <div v-if="state === 'loading'" class="music-skeleton"><div v-for="n in 6" :key="n" class="sk-row"></div></div>
        <p v-else-if="state === 'empty'" class="empty-tip">{{ t('musicEmpty') }}</p>
        <button v-for="(tr, i) in pageTracks" :key="tr.id" class="track-row"
          :class="{ active: (page - 1) * PAGE_SIZE + i === current }" @click="play((page - 1) * PAGE_SIZE + i)">
          <span class="rank" :class="'rank--' + ((page - 1) * PAGE_SIZE + i + 1)">{{ (page - 1) * PAGE_SIZE + i === current && playing ? '♪' : (page - 1) * PAGE_SIZE + i + 1 }}</span>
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
        </div>
      </div>
    </div>
    <audio ref="audio" @timeupdate="progress = audio.currentTime" @loadedmetadata="duration = audio.duration"
      @ended="step(1)" @pause="playing = false" @play="playing = true"></audio>
  </div>
</template>

<style scoped>
.music-page { position: relative; border-radius: 24px; overflow: hidden; padding: 34px 30px 26px; isolation: isolate; }
.music-bg { position: absolute; inset: -40px; z-index: -2; background: url('/cover-bg.jpg') center/cover no-repeat;
  filter: blur(34px) saturate(1.25); transform: scale(1.08); transition: background-image .6s ease; }
.music-veil { position: absolute; inset: 0; z-index: -1; background: linear-gradient(160deg, rgba(8,12,28,.72), rgba(28,18,54,.78)); }
.music-stage { display: flex; gap: 44px; align-items: center; color: #fff; margin-bottom: 30px; }
.vinyl-wrap { position: relative; flex-shrink: 0; }
.vinyl { position: relative; width: 300px; height: 300px; border-radius: 50%;
  background: repeating-radial-gradient(circle, #111 0 2px, #1d1d22 2px 4px);
  box-shadow: 0 34px 70px rgba(0,0,0,.6), inset 0 0 0 2px rgba(255,255,255,.06);
  display: flex; align-items: center; justify-content: center; }
.vinyl.spinning { animation: vinyl-spin 9s linear infinite; }
@keyframes vinyl-spin { from { transform: rotate(0); } to { transform: rotate(360deg); } }
.vinyl-cover { width: 168px; height: 168px; border-radius: 50%; object-fit: cover; border: 5px solid rgba(255,255,255,.18); }
.vinyl-emoji { font-size: 84px; }
.vinyl-hole { position: absolute; width: 22px; height: 22px; border-radius: 50%; background: #0b0f1e; border: 3px solid rgba(255,255,255,.35); }
.tonearm { position: absolute; top: -8px; right: -16px; width: 118px; height: 10px; border-radius: 999px;
  background: linear-gradient(90deg, #d7dbe6, #8b93a7); transform-origin: right center; transform: rotate(-38deg);
  transition: transform .8s ease; box-shadow: 0 8px 18px rgba(0,0,0,.45); }
.tonearm::after { content: ''; position: absolute; right: -13px; top: -9px; width: 28px; height: 28px; border-radius: 50%;
  background: radial-gradient(circle, #e8ecf5, #7c8499); }
.tonearm.on { transform: rotate(-16deg); }
.music-info { flex: 1; min-width: 0; }
.music-title { margin: 0; font-size: 34px; font-weight: 800; line-height: 1.25; }
.music-artist { margin: 8px 0 0; font-size: 15px; color: rgba(255,255,255,.75); }
.lyrics { height: 168px; overflow-y: auto; margin: 20px 0 6px; padding-right: 8px; scrollbar-width: none;
  mask-image: linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent); }
.lyrics::-webkit-scrollbar { display: none; }
.lyric-line { margin: 0; padding: 7px 0; font-size: 16px; line-height: 1.6; color: rgba(255,255,255,.48); transition: all .3s ease; }
.lyric-line.active { color: #fff; font-size: 19px; font-weight: 800; text-shadow: 0 4px 22px rgba(125,211,252,.65); }
.player-bar { height: 7px; border-radius: 999px; background: rgba(255,255,255,.25); margin-top: 18px; cursor: pointer; overflow: hidden; }
.player-bar__fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg, #7dd3fc, #a855f7); transition: width .3s linear; }
.player-time { display: flex; justify-content: space-between; font-size: 12px; color: rgba(255,255,255,.7); margin-top: 7px; font-family: 'JetBrains Mono', Consolas, monospace; }
.player-controls { display: flex; align-items: center; gap: 16px; margin-top: 14px; }
.player-btn { border: none; cursor: pointer; width: 48px; height: 48px; border-radius: 50%; font-size: 18px; color: #fff;
  background: rgba(255,255,255,.16); transition: all .2s ease; }
.player-btn:hover { background: rgba(255,255,255,.3); transform: translateY(-2px); }
.player-btn.play { width: 64px; height: 64px; font-size: 24px; background: linear-gradient(135deg, #5b6cff, #a855f7); box-shadow: 0 14px 32px rgba(124,92,246,.55); }
.music-list { background: rgba(255,255,255,.94); }
.player-layout { display: flex; gap: 18px; align-items: flex-start; }
.player-side { flex: 0 0 190px; background: rgba(10,14,30,.55); backdrop-filter: blur(14px); border: 1px solid rgba(255,255,255,.14);
  border-radius: 18px; padding: 16px 12px; color: #fff; position: sticky; top: 84px; }
.player-side__title { margin: 0 8px 12px; font-size: 14px; font-weight: 800; letter-spacing: .06em; color: rgba(255,255,255,.75); }
.player-side__item { display: flex; justify-content: space-between; align-items: center; width: 100%; border: none; cursor: pointer;
  background: transparent; color: rgba(255,255,255,.85); font-size: 15px; font-weight: 700; padding: 11px 12px; border-radius: 12px; transition: all .2s ease; }
.player-side__item:hover { background: rgba(255,255,255,.12); }
.player-side__item.active { background: linear-gradient(135deg, #5b6cff, #a855f7); color: #fff; box-shadow: 0 10px 24px rgba(124,92,246,.45); }
.player-side__count { font-size: 12px; opacity: .75; font-family: 'JetBrains Mono', Consolas, monospace; }
.player-main { flex: 1; min-width: 0; }
@media (max-width: 860px) { .player-layout { flex-direction: column; } .player-side { flex: none; width: 100%; position: static; display: flex; flex-wrap: wrap; gap: 6px; } .player-side__item { width: auto; } }
.track-row { display: flex; align-items: center; gap: 14px; width: 100%; text-align: left; border: none; background: transparent;
  padding: 11px 14px; border-radius: 13px; cursor: pointer; }
.track-row:hover { background: var(--front-hover-bg); }
.track-row.active { background: var(--front-hover-bg); }
.track-row.active .track-name { color: var(--brand-primary); }
.track-cover { width: 44px; height: 44px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.track-main { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.track-name { font-size: 15px; font-weight: 700; color: var(--front-text-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track-artist { font-size: 12.5px; color: var(--front-text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.track-play { flex-shrink: 0; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 13px; color: var(--front-text-muted); background: var(--front-soft-bg); }
.track-row.active .track-play { color: #fff; background: linear-gradient(135deg, #5b6cff, #a855f7); }
@media (max-width: 860px) {
  .music-stage { flex-direction: column; text-align: center; }
  .player-controls { justify-content: center; }
  .vinyl { width: 240px; height: 240px; }
  .vinyl-cover { width: 132px; height: 132px; }
}
.music-skeleton { padding: 14px; min-height: 420px; }
.music-skeleton .sk-row { height: 52px; border-radius: 14px; margin-bottom: 12px;
  background: linear-gradient(90deg, rgba(255,255,255,.08) 25%, rgba(255,255,255,.18) 50%, rgba(255,255,255,.08) 75%);
  background-size: 200% 100%; animation: sk-shine 1.4s infinite; }

/* 音乐馆重做：日出卡片语言的深色玻璃变体 */
.music-page { border-radius: 28px; border: 1px solid rgba(168,140,255,.35); box-shadow: 0 30px 70px rgba(20,14,60,.45); padding: 38px 34px 30px; }
.music-veil { background: linear-gradient(155deg, rgba(16,14,44,.78), rgba(58,28,92,.72) 55%, rgba(120,52,40,.62)); }
.music-head { color: #fff; margin-bottom: 28px; }
.music-head__eyebrow { font-size: 12px; font-weight: 800; letter-spacing: .28em;
  background: linear-gradient(90deg, #a5b0ff, #ffb38a); -webkit-background-clip: text; background-clip: text; color: transparent; }
.music-head__title { margin: 6px 0 4px; font-size: clamp(30px, 4vw, 42px); font-weight: 900; letter-spacing: -.01em; }
.music-head__desc { margin: 0; color: rgba(255,255,255,.72); font-size: 14.5px; }
.music-stage { background: linear-gradient(155deg, rgba(255,255,255,.10), rgba(255,255,255,.04));
  border: 1px solid rgba(255,255,255,.18); border-radius: 26px; padding: 34px 38px;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 24px 50px rgba(0,0,0,.35); backdrop-filter: blur(14px); }
.vinyl { box-shadow: 0 34px 70px rgba(0,0,0,.65), 0 0 0 10px rgba(255,255,255,.05), 0 0 60px rgba(138,92,246,.45); }
.music-title { font-size: clamp(26px, 3vw, 36px); }
.lyric-line.active { background: linear-gradient(90deg, #fff, #ffb38a); -webkit-background-clip: text; background-clip: text; color: transparent; text-shadow: none; }
.player-bar { height: 8px; background: rgba(255,255,255,.18); }
.player-bar__fill { background: linear-gradient(90deg, #5b6cff, #a855f7, #ff9a62); position: relative; }
.eq { display: flex; align-items: flex-end; gap: 4px; height: 22px; margin-top: 16px; }
.eq i { width: 5px; height: 6px; border-radius: 3px; background: linear-gradient(180deg, #ff9a62, #a855f7); opacity: .45; }
.eq.on i { opacity: 1; animation: eq-bounce 1s ease-in-out infinite; }
.eq.on i:nth-child(2) { animation-delay: .12s; } .eq.on i:nth-child(3) { animation-delay: .24s; }
.eq.on i:nth-child(4) { animation-delay: .36s; } .eq.on i:nth-child(5) { animation-delay: .48s; }
.eq.on i:nth-child(6) { animation-delay: .6s; } .eq.on i:nth-child(7) { animation-delay: .72s; }
@keyframes eq-bounce { 0%,100% { height: 6px; } 50% { height: 22px; } }
.player-btn { background: rgba(255,255,255,.12); border: 1px solid rgba(255,255,255,.2); backdrop-filter: blur(8px); }
.player-btn.play { background: linear-gradient(135deg, #5b6cff, #a855f7 60%, #ff9a62 140%); box-shadow: 0 16px 36px rgba(168,85,247,.55); }
.player-side { background: linear-gradient(160deg, rgba(91,108,255,.22), rgba(255,154,98,.12)), rgba(10,14,30,.55);
  border: 1px solid rgba(168,140,255,.35); border-radius: 22px; box-shadow: 0 18px 40px rgba(0,0,0,.35); }
.player-side__item { border-radius: 14px; }
.player-side__item.active { background: linear-gradient(135deg, #5b6cff, #a855f7 60%, #ff9a62 140%); }
.music-page .music-list { border-radius: 22px !important;
  background: linear-gradient(160deg, rgba(91,108,255,.20), rgba(255,154,98,.10)), rgba(10,14,30,.55) !important;
  border: 1px solid rgba(168,140,255,.35) !important; box-shadow: 0 18px 40px rgba(0,0,0,.35) !important;
  backdrop-filter: blur(14px); }
.track-row { border-radius: 16px; }
.track-cover { border-radius: 12px; box-shadow: 0 6px 16px rgba(0,0,0,.35); }
@media (max-width: 860px) {
  .music-page { padding: 26px 18px 22px; border-radius: 22px; }
  .music-stage { padding: 28px 20px; gap: 26px; }
  .eq { justify-content: center; }
  .music-head { text-align: center; }
}
</style>
