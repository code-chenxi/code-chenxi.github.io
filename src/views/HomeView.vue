<script setup>
import { t, lang, term } from '../i18n.js'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { posts, categories, tags, columns, seriesList, randomCover } from '../posts.js'
import { moments } from '../extra-data.js'
import ArticleCard from '../components/post/ArticleCard.vue'
import AuthorAvatar from '../components/common/AuthorAvatar.vue'
import FilterSelect from '../components/common/FilterSelect.vue'
import Pagination from '../components/common/Pagination.vue'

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
const heroCoverFailed = ref(false)
// 说说轮播：最近三条，5 秒自动切换
const latestMoments = moments.slice(0, 3)
const cur = ref(0)
let timer = null
function go(i) { cur.value = i; restart() }
function restart() {
  clearInterval(timer)
  timer = setInterval(() => (cur.value = (cur.value + 1) % latestMoments.length), 5000)
}
onMounted(restart)
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="home">
    <div class="home-top">
    <!-- 头条：杂志分栏 -->
    <a v-if="banner" class="hero" :href="`#/post/${banner.slug}`">
      <div class="hero__text">
        <span class="hero__eyebrow">✨ {{ t('latest') }}</span>
        <h2 class="hero__title">{{ banner.title }}</h2>
        <p class="hero__desc">{{ banner.summary }}</p>
        <div class="hero__meta">
          <span>{{ banner.date }}</span><span class="dot">·</span>
          <span>{{ term(banner.category) }}</span><span class="dot">·</span>
          <span>{{ banner.words }} {{ t('words') }}</span>
        </div>
        <span class="hero__btn">{{ t('readMore') }}</span>
      </div>
      <div class="hero__cover">
        <img v-if="!heroCoverFailed" :src="banner.cover || randomCover(banner)" alt="" loading="eager" decoding="async" @error="heroCoverFailed = true" />
        <span v-else class="hero__glyph">{{ banner.title.replace(/^[【\[（(\s]+/, '').slice(0, 1) }}</span>
      </div>
    </a>

    <!-- 说说条 -->
    <div class="moment-strip">
      <span class="moment-strip__label">💭 {{ t('moment') }}</span>
      <a href="#/moment" class="moment-slide" :key="cur">
        <AuthorAvatar :size="30" :radius="9" />
        <span class="moment-slide__main">
          <span class="moment-slide__text">{{ lang === 'en' && latestMoments[cur].contentEn ? latestMoments[cur].contentEn : latestMoments[cur].content }}</span>
          <span class="moment-slide__meta">{{ latestMoments[cur].datetime || latestMoments[cur].date }}<span v-if="latestMoments[cur].location"> · 📍{{ lang === 'en' ? (latestMoments[cur].locationEn || latestMoments[cur].location) : latestMoments[cur].location }}</span></span>
        </span>
        <img loading="lazy" decoding="async" v-if="latestMoments[cur].images?.length" class="moment-slide__img" :src="latestMoments[cur].images[0]" alt="" />
      </a>
      <div class="moment-strip__side">
        <div class="moment-dots">
          <button v-for="(m, i) in latestMoments" :key="i" :class="{ active: i === cur }" @click="go(i)" :aria-label="'moment ' + (i + 1)"></button>
        </div>
        <a class="moment-strip__all" href="#/moment">↗ {{ t('viewAll') }}</a>
      </div>
    </div>

    </div>

    <!-- 文章区 -->
    <div class="articles-head-card">
      <div class="section-head">
        <div>
          <h2 class="section-head__title">📝 {{ t('navArticles') }}</h2>
        </div>
      </div>
      <div class="home-filters">
        <FilterSelect v-for="g in filterGroups" :key="g.kind" :label="g.label" :items="g.items"
          :all-label="t('all')" :model-value="filter.kind === g.kind ? filter.value : ''"
          @update:model-value="setFilter(g.kind, $event)" />
        <button v-if="filter.kind" class="home-filter-clear" @click="filter = { kind: '', value: '' }; page = 1">✕ {{ t('clearFilter') }}（{{ filtered.length }}）</button>
        <a class="section-head__more" href="#/archive">{{ t('archive') }} →</a>
      </div>
    </div>

    <div class="article-grid">
      <ArticleCard v-for="p in list" :key="p.slug" :post="p" />
    </div>
    <div v-if="!list.length" class="empty-tip">{{ t('noResult') }}</div>
    <Pagination :page="page" :page-count="pageCount" @change="goPage" />
  </div>
</template>

<style scoped>
.hero {
  display: grid; grid-template-columns: 1.15fr .85fr; overflow: hidden;
  border-radius: 26px; color: #fff; position: relative;
  background: linear-gradient(125deg, #1d2447 0%, #5b6cff 58%, #8a5cf6 100%);
  box-shadow: 0 24px 52px rgba(64,52,140,.28);
  transition: transform .25s ease, box-shadow .25s ease;
}
.hero:hover { transform: translateY(-3px); box-shadow: 0 30px 60px rgba(64,52,140,.34); }
.hero__text { padding: 40px 40px 36px; display: flex; flex-direction: column; align-items: flex-start; position: relative; z-index: 1; }
.hero__eyebrow {
  font-size: var(--fs-mini); font-weight: 800; letter-spacing: .18em; text-transform: uppercase;
  padding: 5px 14px; border-radius: 999px; background: rgba(255,255,255,.18);
  border: 1px solid rgba(255,255,255,.35); backdrop-filter: blur(6px);
}
.hero__title { font-size: var(--fs-display); font-weight: 800; line-height: 1.28; letter-spacing: -.015em; margin: 18px 0 12px; }
.hero__desc {
  font-size: 15px; line-height: 1.8; color: rgba(255,255,255,.88);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.hero__meta { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 16px; font-size: var(--fs-small); font-weight: 600; color: rgba(255,255,255,.75); }
.hero__btn {
  margin-top: auto; padding-top: 0; transform: translateY(0);
  display: inline-block; margin-top: 24px; padding: 11px 26px; border-radius: 999px;
  background: #fff; color: #4c5ce0; font-size: 14px; font-weight: 800;
  box-shadow: 0 12px 28px rgba(20,16,48,.28); transition: transform .2s;
}
.hero:hover .hero__btn { transform: translateX(4px); }
.hero__cover { position: relative; min-height: 300px; overflow: hidden;
  background: linear-gradient(150deg, rgba(255,154,98,.55), rgba(138,92,246,.55)); }
.hero__cover img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; transition: transform .6s ease; }
.hero:hover .hero__cover img { transform: scale(1.05); }
.hero__glyph { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 110px; font-weight: 800; color: rgba(255,255,255,.85); text-shadow: 0 10px 36px rgba(0,0,0,.3); }
.hero__cover::after { content: ''; position: absolute; inset: 0;
  background: linear-gradient(90deg, rgba(91,108,255,.45), transparent 45%), linear-gradient(0deg, rgba(29,36,71,.25), transparent 55%); }

.moment-strip {
  display: flex; align-items: center; gap: var(--sp-5);
  margin-top: var(--sp-5); padding: 16px 20px;
  background: linear-gradient(160deg, rgba(91,108,255,.07), rgba(255,154,98,.07)), var(--front-card-bg);
  border: 1px solid rgba(138,92,246,.22); border-radius: 22px;
  box-shadow: 0 14px 34px rgba(64,52,140,.1);
}
.moment-strip__label { font-size: 15px; font-weight: 800; color: var(--front-text-title); white-space: nowrap; }
.moment-slide { flex: 1; min-width: 0; display: flex; gap: 12px; align-items: center; animation: moment-in .45s ease both; }
@keyframes moment-in { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: none; } }
.moment-slide__main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.moment-slide__text { font-size: 14.5px; line-height: 1.65; color: var(--front-text-body);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.moment-slide__meta { font-size: var(--fs-mini); color: var(--front-text-muted); }
.moment-slide__img { width: 56px; height: 56px; border-radius: 14px; object-fit: cover; flex-shrink: 0; }
.moment-strip__side { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; flex-shrink: 0; }
.moment-dots { display: flex; gap: 6px; }
.moment-dots button { width: 7px; height: 7px; border-radius: 20px; border: none; background: var(--front-border); cursor: pointer; padding: 0; transition: all .3s; }
.moment-dots button.active { width: 22px; background: var(--brand-grad); }
.moment-strip__all { display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: 999px;
  background: linear-gradient(120deg, #5b6cff, #8a5cf6 55%, #ff9a62); color: #fff !important;
  font-size: var(--fs-small); font-weight: 800; white-space: nowrap; text-decoration: none;
  box-shadow: 0 10px 22px rgba(124,92,246,.35); transition: all .22s ease; }
.moment-strip__all:hover { transform: translateY(-2px); box-shadow: 0 14px 28px rgba(124,92,246,.45); }

.home-filters { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: var(--sp-5); }
.home-filter-clear { border: none; background: rgba(245,108,108,.12); color: #f56c6c;
  font-size: 13px; font-weight: 800; padding: 9px 18px; border-radius: 999px; cursor: pointer; min-height: 40px; }

.article-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--sp-5); align-items: stretch; }

@media (max-width: 860px) {
  .hero { grid-template-columns: 1fr; }
  .hero__cover { min-height: 190px; order: -1; }
  .hero__glyph { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 110px; font-weight: 800; color: rgba(255,255,255,.85); text-shadow: 0 10px 36px rgba(0,0,0,.3); }
.hero__cover::after { background: linear-gradient(0deg, rgba(91,108,255,.5), transparent 55%); }
  .hero__text { padding: 26px 24px 28px; }
  .article-grid { grid-template-columns: 1fr; }
}
@media (max-width: 560px) {
  .hero { border-radius: 22px; }
  .hero__cover { min-height: 148px; }
  .hero__glyph { font-size: 72px; }
  .hero__text { padding: 22px 20px 24px; }
  .hero__title { font-size: 25px; margin: 14px 0 10px; }
  .hero__desc { font-size: 14px; }
  .hero__btn { padding: 11px 24px; min-height: 44px; }
  .moment-strip { flex-wrap: wrap; gap: var(--sp-3); padding: 14px 16px; }
  .moment-slide { flex-basis: 100%; order: 3; }
  .moment-strip__side { flex-direction: row; align-items: center; margin-left: auto; }
  .home-filters { gap: 8px; }
}

.articles-head-card { margin: 26px 0 20px; padding: 24px 26px 20px; border-radius: 26px; color: #fff;
  background: linear-gradient(125deg, #5b6cff, #8a5cf6 58%, #ff9a62 135%);
  box-shadow: 0 24px 52px rgba(124,92,246,.35); }
.articles-head-card .section-head { margin: 0 0 16px; }
.articles-head-card .section-head__title { color: #fff; }
.articles-head-card .section-head__eyebrow { color: rgba(255,255,255,.75); }
.articles-head-card .home-filters { margin: 0; align-items: center; }
.articles-head-card .section-head__more { margin-left: auto; background: #fff; color: #6d4ce0; }
.moment-strip__all { font-size: 12.5px; font-weight: 700; opacity: .75; margin-left: 6px; }
.moment-strip__all:hover { opacity: 1; text-decoration: underline; }
@media (max-width: 820px) { .articles-head-card { padding: 20px 18px 16px; } .articles-head-card .section-head__more { margin-left: 0; } }

.home-top { display: grid; grid-template-columns: minmax(0,1fr) 320px; gap: var(--sp-5); align-items: stretch; }
.home-top .moment-strip { margin-top: 0; flex-direction: column; align-items: stretch; justify-content: flex-start; gap: 14px; }
.home-top .moment-slide { flex-direction: column; align-items: flex-start; }
.home-top .moment-slide__text { -webkit-line-clamp: 5; }
.home-top .moment-slide__img { width: 100%; height: 130px; border-radius: 16px; }
.home-top .moment-strip__side { margin-top: auto; flex-direction: row; justify-content: space-between; align-items: center; }
@media (max-width: 1100px) { .home-top { grid-template-columns: 1fr; } .home-top .moment-slide__text { -webkit-line-clamp: 2; } .home-top .moment-slide__img { height: 90px; } }

.home-top .moment-strip__all { margin-left: auto; padding: 9px 20px; border-radius: 999px; font-size: 13.5px; font-weight: 800;
  color: #fff !important; background: rgba(20,20,26,.72); backdrop-filter: blur(12px) saturate(160%);
  border: 1px solid rgba(255,255,255,.25); box-shadow: 0 12px 28px rgba(0,0,0,.28); opacity: 1; text-decoration: none; }
.home-top .moment-strip__all:hover { background: rgba(20,20,26,.88); transform: translateY(-2px); text-decoration: none; }
.articles-head-card a.section-head__more { color: #6d4ce0 !important; font-weight: 800; }

/* 说说卡填满 + 头条标题折行 */
.home-top .moment-slide { flex: 1; min-height: 0; }
.home-top .moment-slide__main { flex: none; }
.home-top .moment-slide__text { -webkit-line-clamp: 6; font-size: 15px; line-height: 1.75; }
.home-top .moment-slide__img { flex: 1; min-height: 120px; height: auto; margin-top: 6px; }
.hero { grid-template-columns: 1.3fr .7fr; }
.hero__title { font-size: clamp(26px, 2.6vw, 36px); line-height: 1.35; text-wrap: balance; word-break: break-word; }
@media (max-width: 1100px) {
  .home-top .moment-slide__img { flex: none; height: 110px; min-height: 0; }
  .home-top .moment-slide__text { -webkit-line-clamp: 3; }
}
@media (max-width: 860px) { .hero { grid-template-columns: 1fr; } }

/* 查看全部 / 归档按钮主题适配 */
.home-top .moment-strip__all { background: rgba(20,20,26,.78); color: #fff !important; }
:global([data-theme='dark']) .home-top .moment-strip__all { background: rgba(255,255,255,.92); color: #26203d !important; border-color: rgba(255,255,255,.5); }
:global([data-theme='dark']) .home-top .moment-strip__all:hover { background: #fff; }
.articles-head-card .section-head__more { background: #fff; color: #6d4ce0 !important; }
:global([data-theme='dark']) .articles-head-card .section-head__more { background: rgba(18,16,34,.85); color: #d9ccff !important; border: 1px solid rgba(255,255,255,.35); }
</style>
