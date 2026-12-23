<script setup>
import { t, lang, term } from '../i18n.js'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { posts, categories, tags, columns, seriesList } from '../posts.js'
import { moments } from '../extra-data.js'
import ArticleCard from '../components/post/ArticleCard.vue'
import AuthorAvatar from '../components/common/AuthorAvatar.vue'

const PAGE_SIZE = 6
const page = ref(1)
const filter = ref({ kind: '', value: '' })
const filtered = computed(() => {
  const { kind, value } = filter.value
  if (!kind) return posts
  if (kind === 'tag') return posts.filter((p) => p.tags.includes(value))
  return posts.filter((p) => p[kind] === value)
})
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const list = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
function setFilter(kind, value) {
  filter.value = value ? { kind, value } : { kind: '', value: '' }
  page.value = 1
}
const filterGroups = computed(() => [
  { kind: 'category', label: '📁 ' + t('category'), items: categories.map((c) => c.name) },
  { kind: 'column', label: '📚 ' + t('column'), items: columns.map((c) => c.name) },
  { kind: 'series', label: '🧵 ' + t('series'), items: seriesList.map((c) => c.name) },
  { kind: 'tag', label: '🏷️ ' + t('tag'), items: tags.map((c) => c.name) }
])
function goPage(p) {
  page.value = Math.min(Math.max(1, p), pageCount.value)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
const banner = computed(() => posts[0])
// 说说轮播：最近三条，4 秒自动切换
const latestMoments = moments.slice(0, 3)
const cur = ref(0)
let timer = null
function go(i) { cur.value = i; restart() }
function restart() {
  clearInterval(timer)
  timer = setInterval(() => (cur.value = (cur.value + 1) % latestMoments.length), 4000)
}
onMounted(restart)
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div>
    <!-- 轮播 Banner 位：原站是轮播图，这里用{{ t('latest') }}做一张大横幅 -->
    <a v-if="banner" class="banner-item" :href="`#/post/${banner.slug}`">
      <div class="banner-item__content">
        <div class="banner-item__badge">{{ t('latest') }}</div>
        <h2 class="banner-item__title">{{ banner.title }}</h2>
        <p class="banner-item__desc">{{ banner.summary }}</p>
        <span class="banner-item__btn">{{ t('readMore') }}</span>
      </div>
    </a>

    <div class="moment-carousel">
      <div class="moment-carousel__head">
        <span>💭 {{ t('moment') }}</span>
        <a href="#/moment">{{ t('viewAll') }} →</a>
      </div>
      <a href="#/moment" class="moment-slide" :key="cur">
        <AuthorAvatar :size="34" :radius="10" />
        <span class="moment-slide__main">
          <span class="moment-slide__text">{{ lang === 'en' && latestMoments[cur].contentEn ? latestMoments[cur].contentEn : latestMoments[cur].content }}</span>
          <span class="moment-slide__meta">{{ latestMoments[cur].datetime || latestMoments[cur].date }}<span v-if="latestMoments[cur].location"> · 📍{{ lang === 'en' ? (latestMoments[cur].locationEn || latestMoments[cur].location) : latestMoments[cur].location }}</span></span>
        </span>
        <img loading="lazy" decoding="async" v-if="latestMoments[cur].images?.length" class="moment-slide__img" :src="latestMoments[cur].images[0]" alt="" />
      </a>
      <div class="moment-dots">
        <button v-for="(m, i) in latestMoments" :key="i" :class="{ active: i === cur }" @click="go(i)"></button>
      </div>
    </div>

    <div class="home-filters">
      <label v-for="g in filterGroups" :key="g.kind" class="home-filter-select">
        <span>{{ g.label }}</span>
        <select :value="filter.kind === g.kind ? filter.value : ''" @change="setFilter(g.kind, $event.target.value)">
          <option value="">{{ t('all') }}</option>
          <option v-for="v in g.items" :key="v" :value="v">{{ term(v) }}</option>
        </select>
      </label>
      <button v-if="filter.kind" class="home-filter-clear" @click="filter = { kind: '', value: '' }; page = 1">✕ {{ t('clearFilter') }}（{{ filtered.length }}）</button>
    </div>

    <ArticleCard v-for="p in list" :key="p.slug" :post="p" />
    <div v-if="!list.length" class="empty-tip">{{ t('noResult') }}</div>
    <nav v-if="pageCount > 1" class="pagination">
      <button class="page-btn" :disabled="page === 1" @click="goPage(page - 1)">‹ {{ t('prevPage') }}</button>
      <button v-for="n in pageCount" :key="n" class="page-btn num" :class="{ active: n === page }" @click="goPage(n)">{{ n }}</button>
      <button class="page-btn" :disabled="page === pageCount" @click="goPage(page + 1)">{{ t('nextPage') }} ›</button>
    </nav>
  </div>
</template>

<style scoped>
.banner-item {
  display: block; border-radius: 12px; overflow: hidden; margin-bottom: 20px;
  background: linear-gradient(120deg, rgba(24, 38, 66, 0.92), rgba(64, 158, 255, 0.75) 60%, rgba(99, 102, 241, 0.8));
  box-shadow: var(--front-shadow-sm); transition: transform 0.2s, box-shadow 0.2s;
}
.banner-item:hover { transform: translateY(-2px); box-shadow: 0 6px 18px var(--front-shadow-color); }
.banner-item__content { padding: 44px 40px 40px; color: #fff; }
.banner-item__badge {
  display: inline-block; font-size: 12px; padding: 3px 12px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.22); backdrop-filter: blur(4px); margin-bottom: 14px;
}
.banner-item__title { font-size: 28px; font-weight: 700; line-height: 1.35; margin-bottom: 10px; }
.banner-item__desc {
  font-size: 14.5px; line-height: 1.75; color: rgba(255, 255, 255, 0.88); max-width: 640px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.banner-item__btn {
  display: inline-block; margin-top: 18px; padding: 7px 20px; border-radius: 999px;
  background: #fff; color: #2f7fd6; font-size: 13.5px; font-weight: 600;
}
.pagination { display: flex; justify-content: center; align-items: center; gap: 8px; margin: 26px 0 8px; flex-wrap: wrap; }
.page-btn { border: 1px solid var(--front-border-light); background: var(--front-card-bg); color: var(--front-text-secondary); border-radius: 10px; padding: 8px 16px; font-size: 13.5px; cursor: pointer; transition: all .18s; }
.page-btn.num { min-width: 38px; padding: 8px 0; font-weight: 600; }
.page-btn:hover:not(:disabled) { border-color: var(--el-color-primary); color: var(--el-color-primary); transform: translateY(-1px); }
.page-btn.active { background: linear-gradient(120deg,#409eff,#6366f1); border-color: transparent; color: #fff; box-shadow: 0 4px 14px rgba(64,158,255,.35); }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.moment-carousel { background: var(--front-card-bg); border-radius: 12px; box-shadow: var(--front-shadow-sm); padding: 16px 20px 12px; margin-bottom: 16px; }
.moment-carousel__head { display: flex; justify-content: space-between; align-items: center; font-size: 15px; font-weight: 700; color: var(--front-text-title); margin-bottom: 12px; }
.moment-carousel__head a { font-size: 12.5px; font-weight: 500; color: var(--el-color-primary); }
.moment-slide { display: flex; gap: 14px; align-items: center; animation: moment-in .45s ease both; min-height: 64px; }
@keyframes moment-in { from { opacity: 0; transform: translateX(18px); } to { opacity: 1; transform: none; } }
.moment-slide__main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 5px; }
.moment-slide__text { font-size: 14.5px; line-height: 1.7; color: var(--front-text-body); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.moment-slide__meta { font-size: 12px; color: var(--front-text-muted); }
.moment-slide__img { width: 64px; height: 64px; border-radius: 10px; object-fit: cover; flex-shrink: 0; }
.moment-dots { display: flex; justify-content: center; gap: 7px; margin-top: 12px; }
.moment-dots button { width: 7px; height: 7px; border-radius: 20px; border: none; background: var(--front-border); cursor: pointer; padding: 0; transition: all .3s; }
.moment-dots button.active { width: 22px; background: var(--el-color-primary); }
.search-input {
  width: 100%; padding: 11px 16px; border-radius: 10px; font-size: 14px;
  border: 1px solid var(--front-border-light); background: var(--front-card-bg);
  color: var(--front-text-body); outline: none; box-shadow: var(--front-shadow-sm);
  transition: border-color 0.2s;
}
.search-input:focus { border-color: var(--el-color-primary); }
.search-input::placeholder { color: var(--front-text-faint); }
@media (max-width: 768px) {
  .banner-item__content { padding: 28px 22px 26px; }
  .banner-item__title { font-size: 21px; }
}
.home-filters { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 18px; }
.home-filter-select { display: inline-flex; align-items: center; gap: 9px; background: var(--front-card-bg);
  border: 1px solid var(--front-border-light); border-radius: 999px; padding: 7px 8px 7px 16px;
  box-shadow: 0 6px 18px rgba(15,23,42,.07); font-size: 13.5px; font-weight: 800; color: var(--front-text-title); }
.home-filter-select select { border: none; outline: none; background: var(--front-soft-bg); color: var(--front-text-body);
  font-size: 13.5px; font-weight: 700; padding: 7px 28px 7px 12px; border-radius: 999px; cursor: pointer; max-width: 170px; }
.home-filter-row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.home-filter-label { font-size: 13px; font-weight: 800; color: var(--front-text-title); min-width: 74px; }
.home-filter-chip { border: 1px solid var(--front-border); background: var(--front-soft-bg); color: var(--front-text-secondary);
  font-size: 13px; font-weight: 700; padding: 6px 14px; border-radius: 999px; cursor: pointer; transition: all .2s ease; }
.home-filter-chip:hover { border-color: var(--el-color-primary); color: var(--el-color-primary); transform: translateY(-1px); }
.home-filter-chip.active { color: #fff; border-color: transparent; background: linear-gradient(135deg, #409eff, #a855f7); box-shadow: 0 8px 20px rgba(99,102,241,.35); }
.home-filter-clear { align-self: flex-start; border: none; background: rgba(245,108,108,.12); color: #f56c6c;
  font-size: 13px; font-weight: 800; padding: 7px 16px; border-radius: 999px; cursor: pointer; }
</style>
