<script setup>
import { computed, onMounted, ref } from 'vue'
import { t, lang } from '../i18n.js'

// AI 简报：构建时抓取 Hacker News + 量子位，news.json 每小时随部署刷新
const items = ref([])
const updated = ref('')
const state = ref('loading')
const filter = ref('all')
const sources = computed(() => ['all', ...new Set(items.value.map((i) => i.source))])
const shown = computed(() => filter.value === 'all' ? items.value : items.value.filter((i) => i.source === filter.value))
const fmtTime = (s) => {
  if (!s) return ''
  const d = new Date(s)
  return d.toLocaleString(lang.value === 'en' ? 'en-US' : 'zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
onMounted(async () => {
  try {
    const r = await fetch('/news.json')
    const data = await r.json()
    items.value = data.list || []
    updated.value = data.updated || ''
    state.value = items.value.length ? 'ok' : 'empty'
  } catch { state.value = 'empty' }
})
</script>

<template>
  <div>
    <div class="page-hero">
      <h1 class="page-hero__title">📰 {{ t('aiNews') }}</h1>
      <p class="page-hero__desc">{{ t('aiNewsDesc') }}<span v-if="updated"> · {{ t('updatedAt') }} {{ fmtTime(updated) }}</span></p>
    </div>
    <div class="news-filters">
      <button v-for="s in sources" :key="s" class="news-filter" :class="{ active: filter === s }" @click="filter = s">
        {{ s === 'all' ? t('all') : s }}
      </button>
    </div>
    <div class="list-card">
      <p v-if="state === 'loading'" class="empty-tip">{{ t('loading') }}</p>
      <p v-else-if="state === 'empty'" class="empty-tip">{{ t('newsEmpty') }}</p>
      <a v-for="(n, i) in shown" :key="n.url + i" class="news-row" :href="n.url" target="_blank" rel="noopener">
        <span class="rank" :class="'rank--' + (i + 1)">{{ i + 1 }}</span>
        <span class="news-main">
          <span class="news-title">{{ n.title }}</span>
          <span class="news-meta">
            <span class="news-source" :class="n.source === '量子位' ? 'qbit' : 'hn'">{{ n.source }}</span>
            <span>{{ fmtTime(n.time) }}</span>
            <span v-if="n.points">▲ {{ n.points }}</span>
          </span>
        </span>
        <span class="news-arrow">↗</span>
      </a>
    </div>
  </div>
</template>

<style scoped>
.news-filters { display: flex; gap: 9px; margin-bottom: 16px; flex-wrap: wrap; }
.news-filter { border: 1px solid var(--front-border); background: var(--front-card-bg); color: var(--front-text-secondary);
  padding: 8px 18px; border-radius: 999px; font-size: 14px; font-weight: 700; cursor: pointer; transition: all .2s ease; }
.news-filter:hover { border-color: var(--el-color-primary); color: var(--el-color-primary); }
.news-filter.active { color: #fff; border-color: transparent; background: linear-gradient(135deg, #409eff, #6366f1); box-shadow: 0 8px 20px rgba(99,102,241,.35); }
.news-row { display: flex; align-items: flex-start; gap: 14px; padding: 15px 14px; border-radius: 13px; text-decoration: none; }
.news-row:hover { background: var(--front-hover-bg); }
.news-main { display: flex; flex-direction: column; gap: 6px; flex: 1; min-width: 0; }
.news-title { font-size: 16px; font-weight: 700; line-height: 1.55; color: var(--front-text-title); }
.news-meta { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--front-text-muted); }
.news-source { font-weight: 800; padding: 2px 9px; border-radius: 999px; font-size: 11.5px; }
.news-source.qbit { color: #db2777; background: rgba(236,72,153,.13); }
.news-source.hn { color: #ea580c; background: rgba(249,115,22,.13); }
.news-arrow { color: var(--front-text-faint); padding-top: 4px; }
</style>
