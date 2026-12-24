<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { posts } from '../posts.js'
import { t, term } from '../i18n.js'
import Icon from '../components/common/Icon.vue'
import Pagination from '../components/common/Pagination.vue'

const yearGroups = computed(() => {
  const map = new Map()
  for (const p of [...posts].sort((a, b) => b.date.localeCompare(a.date))) {
    const y = p.date.slice(0, 4) || '—'
    if (!map.has(y)) map.set(y, [])
    map.get(y).push(p)
  }
  return [...map.entries()].map(([year, items]) => ({ year, items }))
})
const PAGE_SIZE = 20
const page = ref(1)
const sortedPosts = computed(() => [...posts].sort((a, b) => b.date.localeCompare(a.date)))
const pageCount = computed(() => Math.max(1, Math.ceil(sortedPosts.value.length / PAGE_SIZE)))
const pagedGroups = computed(() => {
  const slice = sortedPosts.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE)
  const map = new Map()
  for (const p of slice) {
    const y = p.date.slice(0, 4) || '—'
    if (!map.has(y)) map.set(y, [])
    map.get(y).push(p)
  }
  return [...map.entries()].map(([year, items]) => ({ year, items }))
})
function goPage(p) {
  page.value = Math.min(Math.max(1, p), pageCount.value)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
const latestDate = computed(() => posts.reduce((m, p) => (p.date > m ? p.date : m), ''))
const activeYear = ref('')
function scrollToYear(y) { document.getElementById(`archive-year-${y}`)?.scrollIntoView({ behavior: 'smooth' }) }
let observer
onMounted(() => {
  activeYear.value = yearGroups.value[0]?.year || ''
  observer = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) activeYear.value = e.target.dataset.year }),
    { rootMargin: '-80px 0px -70% 0px' })
  document.querySelectorAll('.year-section').forEach((el) => observer.observe(el))
})
onUnmounted(() => observer?.disconnect())
const month = (d) => t('month', Number(d.slice(5, 7)))
const day = (d) => d.slice(8, 10)
</script>

<template>
  <div>
    <div class="page-hero">
      <h1 class="page-hero__title"><Icon name="archive" :size="26" /> {{ t('archive') }}</h1>
      <p class="page-hero__desc">{{ t('archiveDesc') }}</p>
    </div>
    <div class="archive-stats">
      <div class="stat-card"><div class="stat-card__num">{{ posts.length }}</div><div class="stat-card__label">{{ t('statArticles') }}</div></div>
      <div class="stat-card"><div class="stat-card__num">{{ yearGroups.length }}</div><div class="stat-card__label">{{ t('statYears') }}</div></div>
      <div class="stat-card"><div class="stat-card__num">{{ latestDate }}</div><div class="stat-card__label">{{ t('statLatest') }}</div></div>
    </div>
    <div class="archive-layout">
      <aside class="year-nav">
        <div v-for="g in yearGroups" :key="g.year" class="year-nav__item"
             :class="{ 'is-active': activeYear === g.year }" @click="scrollToYear(g.year)">
          <span class="year-nav__year">{{ g.year }}</span>
          <span class="year-nav__count">{{ t('postsCount', g.items.length) }}</span>
        </div>
      </aside>
      <div class="archive-timeline">
        <section v-for="g in pagedGroups" :id="`archive-year-${g.year}`" :key="g.year" class="year-section" :data-year="g.year">
          <div class="year-section__head">
            <span class="year-section__num">{{ g.year }}</span>
            <span class="year-section__total">{{ t('groupTotal', g.items.length) }}</span>
            <div class="year-section__line"></div>
          </div>
          <a v-for="p in g.items" :key="p.slug" class="archive-item" :href="`#/post/${p.slug}`">
            <div class="archive-item__date"><div class="date-month">{{ month(p.date) }}</div><div class="date-day">{{ day(p.date) }}</div></div>
            <div class="archive-item__body">
              <div class="archive-item__title">{{ p.title }}</div>
              <div class="archive-item__meta">
                <span class="chip chip--cat">📁 {{ t('category') }} · {{ term(p.category) }}</span>
                <span v-if="p.column" class="chip chip--col">📚 {{ t('column') }} · {{ term(p.column) }}</span>
                <span v-if="p.series" class="chip chip--ser">🧵 {{ t('series') }} · {{ term(p.series) }}</span>
                <span v-for="tg in p.tags" :key="tg" class="chip chip--tag"># {{ term(tg) }}</span>
                <span class="meta-date">{{ p.date }}</span>
              </div>
            </div>
            <span class="archive-item__arrow">›</span>
          </a>
        </section>
      </div>
    </div>
    <Pagination :page="page" :page-count="pageCount" @change="goPage" />
  </div>
</template>

<style scoped>
.archive-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 22px; }
.stat-card { padding: 16px 18px; background: var(--front-card-bg); border: 1px solid var(--front-border-light); border-radius: 14px; box-shadow: var(--front-shadow-sm); text-align: center; }
.stat-card__num { font-size: 24px; font-weight: 800; color: var(--brand-primary); line-height: 1.2; font-variant-numeric: tabular-nums; }
.stat-card__label { margin-top: 4px; font-size: 12px; color: var(--front-text-faint); letter-spacing: 2px; }
.archive-layout { display: flex; gap: 20px; align-items: flex-start; }
.year-nav { width: 110px; flex-shrink: 0; position: sticky; top: 80px; display: flex; flex-direction: column; gap: 4px; }
.year-nav__item { display: flex; flex-direction: column; gap: 2px; padding: 8px 12px; border-left: 3px solid transparent; border-radius: 0 10px 10px 0; cursor: pointer; transition: all .2s; }
.year-nav__item:hover { background: var(--front-hover-bg); }
.year-nav__item.is-active { border-left-color: var(--brand-primary); background: var(--front-hover-bg); }
.year-nav__item.is-active .year-nav__year { color: var(--brand-primary); font-weight: 700; }
.year-nav__year { font-size: 15px; color: var(--front-text-body); font-variant-numeric: tabular-nums; }
.year-nav__count { font-size: 11px; color: var(--front-text-faint); }
.archive-timeline { flex: 1; min-width: 0; }
.year-section { margin-bottom: 28px; scroll-margin-top: 76px; }
.year-section__head { display: flex; align-items: baseline; gap: 10px; margin-bottom: 14px; }
.year-section__num { font-size: 26px; font-weight: 800; color: var(--front-text-title); font-variant-numeric: tabular-nums; }
.year-section__total { font-size: 12px; color: var(--front-text-faint); }
.year-section__line { flex: 1; height: 1px; background: linear-gradient(90deg, var(--front-border), transparent); }
.archive-item { display: flex; align-items: center; gap: 16px; padding: 13px 16px; margin-bottom: 10px; background: var(--front-card-bg); border: 1px solid var(--front-border-light); border-radius: 12px; transition: transform .2s, box-shadow .2s, border-color .2s; }
.archive-item:hover { transform: translateX(4px); box-shadow: 0 6px 18px var(--front-shadow-color); border-color: rgba(91,108,255,.35); }
.archive-item:hover .archive-item__title { color: var(--brand-primary); }
.archive-item:hover .archive-item__arrow { opacity: 1; transform: translateX(0); }
.archive-item__date { width: 56px; height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--front-hover-bg); border-radius: 12px; flex-shrink: 0; }
.date-month { font-size: 11px; color: var(--front-text-muted); line-height: 1; margin-bottom: 4px; }
.date-day { font-size: 20px; font-weight: 700; color: var(--front-text-title); line-height: 1; font-variant-numeric: tabular-nums; }
.archive-item__body { flex: 1; min-width: 0; }
.archive-item__title { font-size: 15px; font-weight: 600; color: var(--front-text-body); line-height: 1.5; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; transition: color .2s; }
.archive-item__meta { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.meta-tag { font-size: 11px; padding: 1px 9px; border: 1px solid rgba(91,108,255,.4); color: var(--brand-primary); border-radius: 999px; }
.meta-date { font-size: 12px; color: var(--front-text-faint); font-variant-numeric: tabular-nums; }
.archive-item__arrow { flex-shrink: 0; font-size: 20px; color: var(--brand-primary); opacity: 0; transform: translateX(-4px); transition: all .2s; }
@media (max-width: 768px) {
  .archive-layout { flex-direction: column; }
  .year-nav { position: static; width: 100%; flex-direction: row; overflow-x: auto; padding-bottom: 4px; }
  .year-nav__item { flex-shrink: 0; border-left: none; border-bottom: 3px solid transparent; border-radius: 8px; }
  .year-nav__item.is-active { border-bottom-color: var(--brand-primary); }
  .archive-stats { gap: 10px; margin-bottom: 16px; }
  .stat-card { padding: 14px 8px; }
  .stat-card__num { font-size: 17px; white-space: nowrap; }
  .stat-card__label { letter-spacing: 1px; }
  .archive-item { gap: 12px; padding: 13px 14px; }
  .archive-item__date { width: 50px; height: 50px; }
  .archive-item__title { white-space: normal; }
}
.archive-item__meta { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; margin-top: 8px; }
.chip { font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 999px; }
.chip--cat { color: #fff; background: linear-gradient(135deg, #5b6cff, #8a5cf6); }
.chip--col { color: #fff; background: linear-gradient(135deg,#16a34a,#22c55e); box-shadow: 0 3px 10px rgba(34,197,94,.3); }
.chip--ser { color: #fff; background: linear-gradient(135deg,#d97706,#f59e0b); box-shadow: 0 3px 10px rgba(245,158,11,.3); }
.chip--tag { color: #7c3aed; background: rgba(168,85,247,.12); }
</style>
