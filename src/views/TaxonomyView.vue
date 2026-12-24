<script setup>
import { computed, ref, watch } from 'vue'
import { posts, categories, tags } from '../posts.js'
import { t, term } from '../i18n.js'
import RoseChart from '../components/common/RoseChart.vue'
import Icon from '../components/common/Icon.vue'
import Pagination from '../components/common/Pagination.vue'

const props = defineProps({ kind: { type: String, required: true }, name: { type: String, default: '' } })
const isCat = computed(() => props.kind === 'category')
const active = ref(props.name || (isCat.value ? 'all' : ''))
watch(() => [props.kind, props.name], () => { active.value = props.name || (isCat.value ? 'all' : '') })
const filtered = computed(() => {
  const list = [...posts].sort((a, b) => b.date.localeCompare(a.date))
  if (isCat.value) return active.value === 'all' ? list : list.filter((p) => p.category === active.value)
  return active.value ? list.filter((p) => p.tags.includes(active.value)) : []
})
const cloudColors = ['#5b6cff', '#8b5cf6', '#67c23a', '#e6a23c', '#f0529e', '#13c2c2', '#fa541c']
const tagStyle = (tag, i) => {
  const max = Math.max(...tags.map((x) => x.count), 1)
  const ratio = Math.sqrt(tag.count / max)
  return { fontSize: Math.round(13 + ratio * 23) + 'px', color: cloudColors[i % cloudColors.length], fontWeight: ratio > .75 ? 800 : ratio > .5 ? 700 : 500, opacity: .55 + ratio * .45 }
}
// 玫瑰图点选：分类再点一次回到全部，标签再点一次取消
const onRoseSelect = (name) => {
  if (isCat.value) active.value = active.value === name ? 'all' : name
  else active.value = active.value === name ? '' : name
}
const onRoseClear = () => { active.value = isCat.value ? 'all' : '' }
const PAGE_SIZE = 20
const page = ref(1)
watch(active, () => { page.value = 1 })
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / PAGE_SIZE)))
const paged = computed(() => filtered.value.slice((page.value - 1) * PAGE_SIZE, page.value * PAGE_SIZE))
function goPage(p) {
  page.value = Math.min(Math.max(1, p), pageCount.value)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
const month = (d) => t('month', Number(d.slice(5, 7)))
const day = (d) => d.slice(8, 10)
</script>

<template>
  <div>
    <div class="page-hero">
      <h1 class="page-hero__title"><Icon :name="isCat ? 'folder' : 'tag'" :size="26" /> {{ t(isCat ? 'category' : 'tag') }}
        <span v-if="!isCat" class="page-hero__count">{{ t('tagCount', tags.length) }}</span></h1>
      <p class="page-hero__desc">{{ t(isCat ? 'categoryDesc' : 'tagDesc') }}</p>
    </div>
    <template v-if="isCat">
      <RoseChart :items="categories" :active="active" :all-label="t('all')" :all-count="posts.length"
                 :center-value="filtered.length"
                 :center-label="active === 'all' ? t('all') : term(active)"
                 :hint="t('roseHint')" @select="onRoseSelect" @clear="onRoseClear" />
      <div class="current-category">
        <h2 class="current-category__title"><Icon name="folder" :size="18" /> {{ active === 'all' ? t('all') : term(active) }}</h2>
        <span class="current-category__count">{{ t('countTotal', filtered.length) }}</span>
      </div>
      <div v-if="!filtered.length" class="empty-tip">{{ t('emptyCategory') }}</div>
      <div v-else class="article-list cat-list">
        <a v-for="p in paged" :key="p.slug" class="article-item" :href="`#/post/${p.slug}`">
          <div class="article-item__date"><div class="date-month">{{ month(p.date) }}</div><div class="date-day">{{ day(p.date) }}</div></div>
          <div class="article-item__title">{{ p.title }}</div>
        </a>
      </div>
    </template>
    <template v-else>
      <div class="tag-cloud">
        <span v-for="(tag, i) in tags" :key="tag.name" class="tag-cloud-item"
              :class="{ 'tag-cloud-item--active': active === tag.name }" :style="tagStyle(tag, i)"
              @click="active = active === tag.name ? '' : tag.name">{{ term(tag.name) }}<sup>{{ tag.count }}</sup></span>
      </div>
      <RoseChart :items="tags" :active="active" :all-label="t('all')" :all-count="posts.length"
                 :center-value="active ? filtered.length : posts.length"
                 :center-label="active ? term(active) : t('all')"
                 :hint="t('roseHint')" @select="onRoseSelect" @clear="onRoseClear" />
      <div v-if="active" class="tag-articles">
        <div class="tag-articles__header">
          <span class="tag-articles__title"><Icon name="tag" :size="16" /> {{ t('articlesOf', term(active)) }}</span>
          <button class="clear-btn" @click="active = ''">{{ t('clear') }}</button>
        </div>
        <div v-if="!filtered.length" class="empty-tip">{{ t('emptyTag') }}</div>
        <div v-else class="tag-article-list">
          <a v-for="p in paged" :key="p.slug" class="article-item" :href="`#/post/${p.slug}`">
            <div class="article-item__date"><div class="date-month">{{ month(p.date) }}</div><div class="date-day">{{ day(p.date) }}</div></div>
            <div class="article-item__title">{{ p.title }}</div>
          </a>
        </div>
      </div>
    </template>
    <Pagination :page="page" :page-count="pageCount" @change="goPage" />
  </div>
</template>

<style scoped>
.current-category { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding: 16px 20px; background: var(--front-card-bg); border-radius: 10px; box-shadow: var(--front-shadow-sm); border-bottom: 2px solid var(--brand-primary); }
.current-category__title { font-size: 18px; font-weight: 700; color: var(--front-text-title); }
.current-category__count { font-size: 12px; color: var(--front-text-muted); background: var(--front-hover-bg); padding: 4px 12px; border-radius: 12px; }
.article-list, .tag-articles { background: var(--front-card-bg); border-radius: 12px; padding: 0 20px; box-shadow: var(--front-shadow-sm); }
.article-item { display: flex; align-items: center; gap: 20px; padding: 14px 0; border-bottom: 1px solid var(--front-border-light); transition: transform .2s; }
.article-item:last-child { border-bottom: none; }
.article-item:hover { transform: translateX(4px); }
.article-item:hover .article-item__title { color: var(--brand-primary); }
.cat-list .article-item { border-left: 4px solid var(--brand-primary); padding-left: 16px; margin-left: -20px; margin-right: -20px; padding-right: 20px; }
.cat-list .article-item__date { background: linear-gradient(135deg,#5b6cff,#8a5cf6); border: none; }
.cat-list .date-month, .cat-list .date-day { color: #fff; }
.tag-article-list .article-item { border-bottom: 1.5px dashed rgba(139,92,246,.35); }
.tag-article-list .article-item__date { background: rgba(139,92,246,.12); border: 1.5px solid rgba(139,92,246,.35); border-radius: 50%; }
.tag-article-list .date-day { color: #7c3aed; }
.tag-articles { border-top: 3px solid #8b5cf6; }
.article-item__date { width: 60px; height: 60px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--front-soft-bg); border: 1px solid var(--front-border-light); border-radius: 8px; flex-shrink: 0; }
.date-month { font-size: 12px; color: var(--front-text-muted); line-height: 1; margin-bottom: 4px; }
.date-day { font-size: 20px; font-weight: 700; color: var(--front-text-title); line-height: 1; font-variant-numeric: tabular-nums; }
.article-item__title { font-size: 15px; color: var(--front-text-body); line-height: 1.5; flex: 1; min-width: 0; transition: color .2s; }
.tag-cloud { margin-bottom: 18px; background: var(--front-card-bg); border-radius: 12px; padding: 40px 30px; box-shadow: var(--front-shadow-sm); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 18px 22px; min-height: 200px; }
.tag-cloud-item { cursor: pointer; user-select: none; line-height: 1.3; text-shadow: 0 1px 2px rgba(0,0,0,.08); transition: filter .2s; animation: tag-float 3.6s ease-in-out infinite; }
@keyframes tag-float { 0%,100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-7px) rotate(-1deg); } }
.tag-cloud-item sup { font-size: 11px; margin-left: 2px; opacity: .75; }
.tag-cloud-item:hover { filter: brightness(1.15); animation-play-state: paused; }
.tag-cloud-item:nth-child(3n) { animation-delay: .6s; }
.tag-cloud-item:nth-child(3n+1) { animation-delay: 1.2s; }
.tag-cloud-item:nth-child(4n) { animation-duration: 4.4s; }
.tag-cloud-item--active { filter: brightness(1.15); text-shadow: 0 2px 12px currentColor; text-decoration: underline; text-underline-offset: 5px; }
.tag-articles { margin-top: 24px; }
.tag-articles__header { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--front-border-light); }
.tag-articles__title { font-size: 15px; color: var(--front-text-title); font-weight: 600; }
.clear-btn { border: none; background: transparent; color: var(--front-text-muted); font-size: 13px; cursor: pointer; padding: 4px 8px; border-radius: 6px; }
.clear-btn:hover { color: var(--brand-primary); background: var(--front-hover-bg); }
.tag-article-list { padding-bottom: 8px; }
@media (max-width: 768px) {
  .current-category { padding: 12px 14px; }
  .article-list, .tag-articles { padding: 0 12px; }
  .article-item { gap: 12px; }
  .article-item__date { width: 48px; height: 48px; }
  .date-day { font-size: 16px; }
  .tag-cloud { padding: 22px 12px; gap: 10px 14px; min-height: 0; zoom: .78; }
  .article-item { padding: 13px 0; min-height: 44px; }
  .cat-list .article-item { margin-left: -12px; margin-right: -12px; padding-left: 12px; padding-right: 12px; }
}
</style>
