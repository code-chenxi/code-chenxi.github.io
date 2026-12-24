<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { t, lang } from '../../i18n.js'
import { computed } from 'vue'
import { momentsState, loadMoments } from '../../moments.js'
import AuthorAvatar from './AuthorAvatar.vue'

// 说说轮播卡：最近五条，5 秒自动切换（首页右侧列顶部）
const latestMoments = computed(() => momentsState.value.slice(0, 5))
const cur = ref(0)
const expanded = ref(false)
let timer = null
function go(i) { cur.value = i; expanded.value = false; restart() }
function restart() {
  clearInterval(timer)
  if (latestMoments.value.length < 2) return
  timer = setInterval(() => { if (!expanded.value) cur.value = (cur.value + 1) % latestMoments.value.length }, 5000)
}
onMounted(() => { loadMoments(); restart() })
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="sidebar-card moment-card">
    <div class="sidebar-card__title"><span>💭</span><span>{{ t('moment') }}</span></div>
    <div v-if="!latestMoments.length" class="moment-empty">
      <span class="moment-empty__icon">💭</span>
      <span>{{ t('momentEmpty') }}</span>
    </div>
    <a v-else href="#/moment" class="moment-slide" :key="cur">
      <span class="moment-slide__head">
        <AuthorAvatar :size="30" :radius="9" />
        <span class="moment-slide__meta">{{ latestMoments[cur].datetime || latestMoments[cur].date }}<span v-if="latestMoments[cur].location"> · 📍{{ lang === 'en' ? (latestMoments[cur].locationEn || latestMoments[cur].location) : latestMoments[cur].location }}</span></span>
      </span>
      <span class="moment-slide__text">{{ lang === 'en' && latestMoments[cur].contentEn ? latestMoments[cur].contentEn : latestMoments[cur].content }}</span>
      <span class="moment-slide__media">
        <template v-if="latestMoments[cur].images?.length">
          <img loading="lazy" decoding="async" class="moment-slide__img" :src="latestMoments[cur].images[0]" alt="" />
          <button v-if="latestMoments[cur].images.length > 1" class="moment-slide__more" @click.prevent.stop="expanded = !expanded">
            {{ expanded ? '收起' : '+' + (latestMoments[cur].images.length - 1) }}
          </button>
        </template>
        <span v-else class="moment-slide__placeholder">💭</span>
      </span>
      <span v-if="expanded && latestMoments[cur].images?.length > 1" class="moment-slide__grid">
        <img v-for="(img, i) in latestMoments[cur].images" :key="i" loading="lazy" decoding="async" :src="img" alt="" />
      </span>
    </a>
    <div v-if="latestMoments.length" class="moment-card__foot">
      <div class="moment-dots">
        <button v-for="(m, i) in latestMoments" :key="i" :class="{ active: i === cur }" @click="go(i)" :aria-label="'moment ' + (i + 1)"></button>
      </div>
      <a class="moment-card__all" href="#/moment">↗ {{ t('viewAll') }}</a>
    </div>
  </div>
</template>

<style scoped>
.moment-empty { min-height: 180px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;
  color: var(--front-text-muted); font-size: 14px; border-radius: 16px;
  background: linear-gradient(135deg, rgba(91,108,255,.10), rgba(138,92,246,.10) 55%, rgba(255,154,98,.12)); }
.moment-empty__icon { font-size: 34px; opacity: .72; }
.moment-slide { display: flex; flex-direction: column; gap: 10px; text-decoration: none; animation: moment-in .45s ease both; }
@keyframes moment-in { from { opacity: 0; transform: translateX(14px); } to { opacity: 1; transform: none; } }
.moment-slide__head { display: flex; align-items: center; gap: 10px; }
.moment-slide__meta { font-size: var(--fs-mini); color: var(--front-text-muted); }
.moment-slide__text { font-size: 14.5px; line-height: 1.75; color: var(--front-text-body);
  min-height: 4.2em; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.moment-slide__media { position: relative; display: block; height: 130px; border-radius: 16px; overflow: hidden; flex-shrink: 0; }
.moment-slide__img { width: 100%; height: 100%; object-fit: cover; display: block; }
.moment-slide__placeholder { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; font-size: 34px;
  background: linear-gradient(135deg, rgba(91,108,255,.16), rgba(138,92,246,.16) 55%, rgba(255,154,98,.18)); }
.moment-slide__more { position: absolute; right: 10px; bottom: 10px; min-width: 44px; padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,.4);
  background: rgba(16,14,30,.62); backdrop-filter: blur(8px); color: #fff; font-size: 13px; font-weight: 800; cursor: pointer; }
.moment-slide__grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
.moment-slide__grid img { width: 100%; height: 76px; border-radius: 12px; object-fit: cover; display: block; }
.moment-card__foot { display: flex; align-items: center; justify-content: space-between; margin-top: 14px; }
.moment-dots { display: flex; gap: 6px; }
.moment-dots button { width: 7px; height: 7px; border-radius: 20px; border: none; background: var(--front-border); cursor: pointer; padding: 0; transition: all .3s; }
.moment-dots button.active { width: 22px; background: var(--brand-grad); }
.moment-card__all { padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 800; text-decoration: none;
  color: #fff !important; background: rgba(20,20,26,.78); backdrop-filter: blur(12px) saturate(160%);
  border: 1px solid rgba(255,255,255,.25); box-shadow: 0 10px 24px rgba(0,0,0,.24); transition: all .22s ease; }
.moment-card__all:hover { background: rgba(20,20,26,.9); transform: translateY(-2px); }
:global([data-theme='dark']) .moment-card__all { background: rgba(255,255,255,.92); color: #26203d !important; border-color: rgba(255,255,255,.5); }
:global([data-theme='dark']) .moment-card__all:hover { background: #fff; }
</style>
