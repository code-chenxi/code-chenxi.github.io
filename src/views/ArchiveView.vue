<script setup>
import { computed } from 'vue'
import { posts } from '../posts.js'

const years = computed(() => {
  const map = new Map()
  for (const p of posts) {
    const y = (p.date || '').slice(0, 4) || '未知'
    if (!map.has(y)) map.set(y, [])
    map.get(y).push(p)
  }
  return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0]))
})
</script>

<template>
  <div>
    <h2 class="page-title">归档 <small>共 {{ posts.length }} 篇</small></h2>
    <div v-for="[year, list] in years" :key="year" class="archive-card">
      <h3 class="archive-year">{{ year }} <small>{{ list.length }} 篇</small></h3>
      <a v-for="p in list" :key="p.slug" class="archive-row" :href="`#/post/${p.slug}`">
        <span class="archive-date">{{ p.date.slice(5) }}</span>
        <span class="archive-title">{{ p.title }}</span>
        <span class="tag-chip">{{ p.category }}</span>
      </a>
    </div>
    <div v-if="!posts.length" class="empty-tip">还没有文章。</div>
  </div>
</template>

<style scoped>
.archive-card { background: var(--front-card-bg); border-radius: 12px; padding: 22px 24px; box-shadow: var(--front-shadow-sm); margin-bottom: 16px; }
.archive-year { font-size: 18px; color: var(--front-text-title); margin-bottom: 12px; }
.archive-year small { font-size: 13px; color: var(--front-text-muted); font-weight: 400; margin-left: 6px; }
.archive-row {
  display: flex; align-items: center; gap: 14px; padding: 10px 8px; border-radius: 8px;
  border-bottom: 1px dashed var(--front-border-light); transition: background 0.2s;
}
.archive-row:last-child { border-bottom: none; }
.archive-row:hover { background: var(--front-hover-bg); }
.archive-date { font-size: 13px; color: var(--front-text-muted); font-variant-numeric: tabular-nums; flex-shrink: 0; }
.archive-title { flex: 1; font-size: 14.5px; color: var(--front-text-body); min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.archive-row:hover .archive-title { color: var(--el-color-primary); }
</style>
