<script setup>
import { computed, ref, watch } from 'vue'
import { posts, categories, tags } from '../posts.js'
import { t } from '../i18n.js'

const props = defineProps({ kind: { type: String, required: true }, name: { type: String, default: '' } })
const isCat = computed(() => props.kind === 'category')
const active = ref(props.name || (isCat.value ? 'all' : ''))
watch(() => [props.kind, props.name], () => { active.value = props.name || (isCat.value ? 'all' : '') })
const filtered = computed(() => {
  const list = [...posts].sort((a, b) => b.date.localeCompare(a.date))
  if (isCat.value) return active.value === 'all' ? list : list.filter((p) => p.category === active.value)
  return active.value ? list.filter((p) => p.tags.includes(active.value)) : []
})
const cloudColors = ['#409eff', '#8b5cf6', '#67c23a', '#e6a23c', '#f0529e', '#13c2c2', '#fa541c']
const tagStyle = (tag, i) => {
  const max = Math.max(...tags.map((x) => x.count), 1)
  return { fontSize: 14 + Math.round((tag.count / max) * 12) + 'px', color: cloudColors[i % cloudColors.length], fontWeight: tag.count >= max ? 700 : 500 }
}
const month = (d) => t('month', Number(d.slice(5, 7)))
const day = (d) => d.slice(8, 10)
</script>

<template>
  <div>
    <div class="page-hero">
      <h1 class="page-hero__title">{{ isCat ? '🗂' : '🏷' }} {{ t(isCat ? 'category' : 'tag') }}
        <span v-if="!isCat" class="page-hero__count">{{ t('tagCount', tags.length) }}</span></h1>
      <p class="page-hero__desc">{{ t(isCat ? 'categoryDesc' : 'tagDesc') }}</p>
    </div>
    <template v-if="isCat">
      <div class="category-tabs"><div class="category-tabs__list">
        <span class="category-tab" :class="{ 'category-tab--active': active === 'all' }" @click="active = 'all'">🗂 {{ t('all') }}</span>
        <span v-for="c in categories" :key="c.name" class="category-tab"
              :class="{ 'category-tab--active': active === c.name }" @click="active = c.name">📁 {{ c.name }}<small>{{ c.count }}</small></span>
      </div></div>
      <div class="current-category">
        <h2 class="current-category__title">🗂 {{ active === 'all' ? t('all') : active }}</h2>
        <span class="current-category__count">{{ t('countTotal', filtered.length) }}</span>
      </div>
      <div v-if="!filtered.length" class="empty-tip">{{ t('emptyCategory') }}</div>
      <div v-else class="article-list">
        <a v-for="p in filtered" :key="p.slug" class="article-item" :href="`#/post/${p.slug}`">
          <div class="article-item__date"><div class="date-month">{{ month(p.date) }}</div><div class="date-day">{{ day(p.date) }}</div></div>
          <div class="article-item__title">{{ p.title }}</div>
        </a>
      </div>
    </template>
    <template v-else>
      <div class="tag-cloud">
        <span v-for="(tag, i) in tags" :key="tag.name" class="tag-cloud-item"
              :class="{ 'tag-cloud-item--active': active === tag.name }" :style="tagStyle(tag, i)"
              @click="active = active === tag.name ? '' : tag.name">{{ tag.name }}<sup>{{ tag.count }}</sup></span>
      </div>
      <div v-if="active" class="tag-articles">
        <div class="tag-articles__header">
          <span class="tag-articles__title">🏷 {{ t('articlesOf', active) }}</span>
          <button class="clear-btn" @click="active = ''">{{ t('clear') }}</button>
        </div>
        <div v-if="!filtered.length" class="empty-tip">{{ t('emptyTag') }}</div>
        <div v-else class="tag-article-list">
          <a v-for="p in filtered" :key="p.slug" class="article-item" :href="`#/post/${p.slug}`">
            <div class="article-item__date"><div class="date-month">{{ month(p.date) }}</div><div class="date-day">{{ day(p.date) }}</div></div>
            <div class="article-item__title">{{ p.title }}</div>
          </a>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.category-tabs { background: var(--front-card-bg); border-radius: 10px; padding: 12px 16px; margin-bottom: 20px; box-shadow: var(--front-shadow-sm); overflow-x: auto; }
.category-tabs__list { display: flex; gap: 8px; white-space: nowrap; }
.category-tab { display: inline-flex; align-items: center; gap: 5px; padding: 6px 14px; border-radius: 20px; font-size: 13px; color: var(--front-text-secondary); cursor: pointer; transition: all .2s; border: 1px solid transparent; }
.category-tab small { font-size: 11px; color: var(--front-text-faint); }
.category-tab:hover { color: var(--el-color-primary); background: var(--front-hover-bg); }
.category-tab--active { color: var(--el-color-primary); background: var(--front-hover-bg); border-color: rgba(64,158,255,.25); font-weight: 600; }
.current-category { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding: 16px 20px; background: var(--front-card-bg); border-radius: 10px; box-shadow: var(--front-shadow-sm); border-bottom: 2px solid var(--el-color-primary); }
.current-category__title { font-size: 18px; font-weight: 700; color: var(--front-text-title); }
.current-category__count { font-size: 12px; color: var(--front-text-muted); background: var(--front-hover-bg); padding: 4px 12px; border-radius: 12px; }
.article-list, .tag-articles { background: var(--front-card-bg); border-radius: 12px; padding: 0 20px; box-shadow: var(--front-shadow-sm); }
.article-item { display: flex; align-items: center; gap: 20px; padding: 14px 0; border-bottom: 1px solid var(--front-border-light); transition: transform .2s; }
.article-item:last-child { border-bottom: none; }
.article-item:hover { transform: translateX(4px); }
.article-item:hover .article-item__title { color: var(--el-color-primary); }
.article-item__date { width: 60px; height: 60px; display: flex; flex-direction: column; align-items: center; justify-content: center; background: var(--front-soft-bg); border: 1px solid var(--front-border-light); border-radius: 8px; flex-shrink: 0; }
.date-month { font-size: 12px; color: var(--front-text-muted); line-height: 1; margin-bottom: 4px; }
.date-day { font-size: 20px; font-weight: 700; color: var(--front-text-title); line-height: 1; font-variant-numeric: tabular-nums; }
.article-item__title { font-size: 15px; color: var(--front-text-body); line-height: 1.5; flex: 1; min-width: 0; transition: color .2s; }
.tag-cloud { background: var(--front-card-bg); border-radius: 12px; padding: 40px 30px; box-shadow: var(--front-shadow-sm); display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 18px 22px; min-height: 200px; }
.tag-cloud-item { cursor: pointer; user-select: none; line-height: 1.3; text-shadow: 0 1px 2px rgba(0,0,0,.08); transition: filter .2s, transform .2s; }
.tag-cloud-item sup { font-size: 11px; margin-left: 2px; opacity: .75; }
.tag-cloud-item:hover { filter: brightness(1.12); transform: translateY(-2px); }
.tag-cloud-item--active { filter: brightness(1.15); text-shadow: 0 2px 12px currentColor; text-decoration: underline; text-underline-offset: 5px; }
.tag-articles { margin-top: 24px; }
.tag-articles__header { display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid var(--front-border-light); }
.tag-articles__title { font-size: 15px; color: var(--front-text-title); font-weight: 600; }
.clear-btn { border: none; background: transparent; color: var(--front-text-muted); font-size: 13px; cursor: pointer; padding: 4px 8px; border-radius: 6px; }
.clear-btn:hover { color: var(--el-color-primary); background: var(--front-hover-bg); }
.tag-article-list { padding-bottom: 8px; }
@media (max-width: 768px) {
  .current-category { padding: 12px 14px; }
  .article-list, .tag-articles { padding: 0 12px; }
  .article-item { gap: 12px; }
  .article-item__date { width: 48px; height: 48px; }
  .date-day { font-size: 16px; }
  .tag-cloud { padding: 24px 14px; gap: 12px 16px; }
}
</style>
