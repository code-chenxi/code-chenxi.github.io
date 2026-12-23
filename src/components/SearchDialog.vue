<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { posts } from '../posts.js'
import { t, term } from '../i18n.js'

// 搜索对话框：导航搜索图标 / Ctrl+K / 首页搜索框打开，不再有单独搜索页
const open = ref(false)
const keyword = ref('')
const inputEl = ref(null)

const results = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return posts.slice(0, 6)
  return posts.filter((p) =>
    [p.title, p.category, p.column, p.series, p.summary, p.body, ...p.tags]
      .join(' ').toLowerCase().includes(k))
})

async function show() {
  open.value = true
  await nextTick()
  inputEl.value?.focus()
  inputEl.value?.select()
}
function hide() { open.value = false }
function go(p) {
  hide()
  location.hash = `#/post/${p.slug}`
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
        <button v-for="p in results" :key="p.slug" class="search-result" @click="go(p)">
          <span class="search-result__title">{{ p.title }}</span>
          <span class="search-result__meta">{{ term(p.category) }} · {{ p.date }}<span v-if="p.tags.length"> · {{ p.tags.map(term).join(' / ') }}</span></span>
          <span class="search-result__summary">{{ p.summary }}</span>
        </button>
      </div>
      <div class="search-dialog__foot">Ctrl+K {{ t('search') }} · Esc {{ t('close') }} · Enter {{ t('openFirst') }}</div>
    </div>
  </div>
</template>

<style scoped>
.search-overlay {
  position: fixed; inset: 0; z-index: 300; background: rgba(15, 23, 42, .45);
  backdrop-filter: blur(4px); display: flex; justify-content: center; align-items: flex-start;
  padding: 10vh 16px 16px; animation: search-fade .18s ease;
}
@keyframes search-fade { from { opacity: 0; } to { opacity: 1; } }
.search-dialog {
  width: 640px; max-width: 100%; background: var(--front-card-bg); border-radius: 16px;
  box-shadow: 0 24px 64px rgba(0,0,0,.28); overflow: hidden; animation: search-pop .2s ease;
}
@keyframes search-pop { from { opacity: 0; transform: translateY(-10px) scale(.98); } to { opacity: 1; transform: none; } }
.search-dialog__head { display: flex; align-items: center; gap: 10px; padding: 16px 18px; border-bottom: 1px solid var(--front-border-light); }
.search-dialog__icon { font-size: 18px; }
.search-dialog__head input { flex: 1; border: none; outline: none; background: transparent; font-size: 16px; color: var(--front-text-body); }
.search-dialog__head input::placeholder { color: var(--front-text-faint); }
.search-dialog__close { border: none; background: var(--front-soft-bg); color: var(--front-text-muted); width: 28px; height: 28px; border-radius: 8px; cursor: pointer; }
.search-dialog__body { max-height: 52vh; overflow-y: auto; padding: 10px; }
.search-empty { text-align: center; color: var(--front-text-muted); font-size: 14px; padding: 28px 0; }
.search-result { display: flex; flex-direction: column; gap: 3px; width: 100%; text-align: left; border: none; background: transparent; padding: 12px 14px; border-radius: 10px; cursor: pointer; }
.search-result:hover { background: var(--front-hover-bg); }
.search-result__title { font-size: 15px; font-weight: 600; color: var(--front-text-title); }
.search-result__meta { font-size: 12px; color: var(--el-color-primary); }
.search-result__summary { font-size: 13px; color: var(--front-text-muted); display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
.search-dialog__foot { padding: 10px 18px; border-top: 1px solid var(--front-border-light); font-size: 12px; color: var(--front-text-faint); }
</style>
