<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { posts, categories, tags, columns, seriesList } from '../../posts.js'
import { moments, resources, linkGroups } from '../../extra-data.js'
import { t, term, lang } from '../../i18n.js'

// 搜索对话框：全站搜索——文章 / 专栏 / 系列 / 分类 / 标签 / 说说 / 项目 / 网址
const open = ref(false)
const keyword = ref('')
const inputEl = ref(null)

const index = computed(() => [
  ...posts.map((p) => ({
    kind: 'post', icon: '📝', title: p.title, href: `#/post/${p.slug}`,
    meta: `${term(p.category)} · ${p.date}`, summary: p.summary,
    chips: [`📁 ${t('category')} · ${term(p.category)}`, p.column && `📚 ${t('column')} · ${term(p.column)}`, p.series && `🧵 ${t('series')} · ${term(p.series)}`, ...p.tags.map((x) => `# ${term(x)}`)].filter(Boolean),
    text: [p.title, p.category, p.column, p.series, p.summary, p.body, ...p.tags].join(' ')
  })),
  ...columns.map((c) => ({
    kind: 'column', icon: '📚', title: term(c.name), href: `#/column/${encodeURIComponent(c.name)}`,
    meta: t('column'), summary: t('countTotal', c.count), chips: [`📚 ${t('column')}`],
    text: `专栏 column ${c.name}`
  })),
  ...seriesList.map((c) => ({
    kind: 'series', icon: '🧵', title: term(c.name), href: `#/series/${encodeURIComponent(c.name)}`,
    meta: t('series'), summary: t('countTotal', c.count), chips: [`🧵 ${t('series')}`],
    text: `系列 series ${c.name}`
  })),
  ...categories.map((c) => ({
    kind: 'category', icon: '📁', title: term(c.name), href: `#/category/${encodeURIComponent(c.name)}`,
    meta: t('category'), summary: t('countTotal', c.count), chips: [`📁 ${t('category')}`],
    text: `分类 category ${c.name}`
  })),
  ...tags.map((c) => ({
    kind: 'tag', icon: '🏷️', title: `# ${term(c.name)}`, href: `#/tag/${encodeURIComponent(c.name)}`,
    meta: t('tag'), summary: t('countTotal', c.count), chips: [`# ${term(c.name)}`],
    text: `标签 tag ${c.name}`
  })),
  ...moments.map((m, i) => ({
    kind: 'moment', icon: '💭', title: (lang.value === 'en' && m.contentEn ? m.contentEn : m.content).slice(0, 42),
    href: '#/moment', meta: `${t('moment')} · ${m.date}`, summary: lang.value === 'en' && m.contentEn ? m.contentEn : m.content,
    chips: [`💭 ${t('moment')}`], text: `说说 moment ${m.content}`
  })),
  ...resources.map((r) => ({
    kind: 'project', icon: '🚀', title: r.name, href: r.url, external: true,
    meta: t('resource'), summary: lang.value === 'en' && r.descEn ? r.descEn : r.desc,
    chips: [term(r.tag)], text: `项目 project ${r.name} ${r.tag} ${r.desc}`
  })),
  ...linkGroups.flatMap((g) => g.links.map((l) => ({
    kind: 'link', icon: '🧭', title: term(l.name), href: l.url, external: true,
    meta: term(g.group), summary: lang.value === 'en' && l.descEn ? l.descEn : l.desc,
    chips: [`🧭 ${t('link')}`], text: `网址 link ${l.name} ${g.group} ${l.desc}`
  })))
])

const shown = ref(14)
const results = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  const all = !k ? index.value : index.value.filter((i) => i.text.toLowerCase().includes(k))
  return all.slice(0, shown.value)
})

const total = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  return !k ? index.value.length : index.value.filter((i) => i.text.toLowerCase().includes(k)).length
})
async function show() {
  open.value = true
  await nextTick()
  inputEl.value?.focus()
  inputEl.value?.select()
}
function hide() { open.value = false }
function go(item) {
  hide()
  if (item.external) window.open(item.href, '_blank', 'noopener')
  else location.hash = item.href
}
function onKey(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); show() }
  if (e.key === 'Escape' && open.value) hide()
}
onMounted(() => {
  addEventListener('keydown', onKey)
  addEventListener('open-search', show)
})
onUnmounted(() => {
  removeEventListener('keydown', onKey)
  removeEventListener('open-search', show)
})
</script>

<template>
  <div v-if="open" class="search-overlay" @click.self="hide">
    <div class="search-dialog" role="dialog" aria-modal="true">
      <div class="search-dialog__head">
        <span class="search-dialog__icon">🔍</span>
        <input ref="inputEl" v-model="keyword" :placeholder="t('searchPh')"
          @keyup.enter="results[0] && go(results[0])" />
        <button class="search-dialog__close" @click="hide">✕</button>
      </div>
      <div class="search-dialog__body">
        <p v-if="!results.length" class="search-empty">{{ t('noResult') }}</p>
        <button v-for="(item, i) in results" :key="item.kind + item.title + i" class="search-result" @click="go(item)">
          <span class="search-result__icon">{{ item.icon }}</span>
          <span class="search-result__main">
            <span class="search-result__title">{{ item.title }}</span>
            <span class="search-result__meta">{{ item.meta }}</span>
            <span v-if="item.chips.length" class="search-result__chips">
              <span v-for="chip in item.chips" :key="chip" class="search-chip">{{ chip }}</span>
            </span>
            <span class="search-result__summary">{{ item.summary }}</span>
          </span>
          <span class="search-result__arrow">{{ item.external ? '↗' : '→' }}</span>
        </button>
      </div>
      <button v-if="shown < total" class="load-more-btn" @click="shown += 14">{{ t('loadMore') }}（{{ total - shown }}）</button>
      <div class="search-dialog__foot">Ctrl+K {{ t('search') }} · Esc {{ t('close') }} · Enter {{ t('openFirst') }}</div>
    </div>
  </div>
</template>

<style scoped>
.search-overlay {
  position: fixed; inset: 0; z-index: 300; background: rgba(15, 23, 42, .5);
  backdrop-filter: blur(5px); display: flex; justify-content: center; align-items: flex-start;
  padding: 7vh 16px 16px; animation: search-fade .18s ease;
}
@keyframes search-fade { from { opacity: 0; } to { opacity: 1; } }
.search-dialog {
  width: 860px; max-width: 100%; background: var(--front-card-bg); border-radius: 20px;
  box-shadow: 0 30px 80px rgba(0,0,0,.35); overflow: hidden; animation: search-pop .2s ease;
}
@keyframes search-pop { from { opacity: 0; transform: translateY(-12px) scale(.98); } to { opacity: 1; transform: none; } }
.search-dialog__head { display: flex; align-items: center; gap: 12px; padding: 20px 22px; border-bottom: 1px solid var(--front-border-light); }
.search-dialog__icon { font-size: 21px; }
.search-dialog__head input { flex: 1; border: none; outline: none; background: transparent; font-size: 18px; color: var(--front-text-body); }
.search-dialog__head input::placeholder { color: var(--front-text-faint); }
.search-dialog__close { border: none; background: var(--front-soft-bg); color: var(--front-text-muted); width: 32px; height: 32px; border-radius: 9px; cursor: pointer; font-size: 15px; }
.search-dialog__body { max-height: 66vh; overflow-y: auto; padding: 12px; }
.search-empty { text-align: center; color: var(--front-text-muted); font-size: 14px; padding: 34px 0; }
.search-result { display: flex; gap: 14px; align-items: flex-start; width: 100%; text-align: left; border: none; background: transparent; padding: 14px 16px; border-radius: 13px; cursor: pointer; }
.search-result:hover { background: var(--front-hover-bg); }
.search-result__icon { flex-shrink: 0; width: 40px; height: 40px; border-radius: 11px; display: flex; align-items: center; justify-content: center; font-size: 19px; background: var(--front-soft-bg); }
.search-result__main { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1; }
.search-result__title { font-size: 16px; font-weight: 700; color: var(--front-text-title); }
.search-result__meta { font-size: 12.5px; color: var(--front-text-muted); }
.search-result__chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 2px 0; }
.search-chip { font-size: 12px; font-weight: 700; color: #7c3aed; background: rgba(139,92,246,.14); border: 1px solid rgba(139,92,246,.35); padding: 3px 10px; border-radius: 999px; }
.search-result__summary { font-size: 13px; color: var(--front-text-muted); display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
.search-result__arrow { flex-shrink: 0; color: var(--front-text-faint); font-size: 15px; padding-top: 10px; }
.search-dialog__foot { padding: 12px 22px; border-top: 1px solid var(--front-border-light); font-size: 12.5px; color: var(--front-text-faint); }
@media (max-width: 640px) {
  .search-overlay { padding: 10px; align-items: flex-start; }
  .search-dialog { display: flex; flex-direction: column; max-height: calc(100dvh - 20px); border-radius: 18px; }
  .search-dialog__head { padding: 14px 16px; gap: 10px; }
  .search-dialog__head input { font-size: 16px; min-width: 0; }
  .search-dialog__close { width: 38px; height: 38px; flex-shrink: 0; }
  .search-dialog__body { max-height: none; flex: 1; overflow-y: auto; padding: 8px; -webkit-overflow-scrolling: touch; }
  .search-result { padding: 12px 10px; gap: 11px; }
  .search-result__icon { width: 34px; height: 34px; font-size: 16px; border-radius: 10px; }
  .search-result__title { font-size: 15px; line-height: 1.45; }
  .search-result__arrow { display: none; }
  .search-dialog__foot { display: none; }
}
</style>
