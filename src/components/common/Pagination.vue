<script setup>
import { computed, ref } from 'vue'
import { t } from '../../i18n.js'

const props = defineProps({
  page: { type: Number, required: true },
  pageCount: { type: Number, required: true }
})
const emit = defineEmits(['change'])
const jump = ref('')
function goJump() {
  const n = parseInt(jump.value, 10)
  if (!Number.isFinite(n)) return
  emit('change', Math.min(props.pageCount, Math.max(1, n)))
  jump.value = ''
}

// 窗口式页码：1 … 当前±2 … 末页，页数再多也只渲染约 9 个控件
const items = computed(() => {
  const total = props.pageCount
  const cur = props.page
  if (total <= 9) return Array.from({ length: total }, (_, i) => i + 1)
  const keep = new Set([1, total, cur - 2, cur - 1, cur, cur + 1, cur + 2])
  const pages = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  const out = []
  let prev = 0
  for (const n of pages) {
    if (prev && n - prev > 1) out.push('…')
    out.push(n)
    prev = n
  }
  return out
})
</script>

<template>
  <nav v-if="pageCount > 1" class="pagination" aria-label="pagination">
    <button class="page-btn nav" :disabled="page === 1" @click="emit('change', page - 1)">
      ‹ <span class="nav-label">{{ t('prevPage') }}</span>
    </button>
    <template v-for="(n, i) in items" :key="i">
      <span v-if="n === '…'" class="page-ellipsis" aria-hidden="true">…</span>
      <button v-else class="page-btn num" :class="{ active: n === page }" :aria-current="n === page ? 'page' : undefined" @click="emit('change', n)">{{ n }}</button>
    </template>
    <button class="page-btn nav" :disabled="page === pageCount" @click="emit('change', page + 1)">
      <span class="nav-label">{{ t('nextPage') }}</span> ›
    </button>
    <span class="page-jump">
      <span class="jump-label">{{ t('jumpTo') }}</span>
      <input v-model="jump" class="jump-input" type="number" inputmode="numeric" min="1" :max="pageCount" :placeholder="String(page)" :aria-label="t('jumpTo')" @keyup.enter="goJump" />
      <span v-if="t('pageUnit')" class="jump-label">{{ t('pageUnit') }}</span>
      <button class="page-btn jump-btn" @click="goJump">{{ t('goPage') }}</button>
    </span>
  </nav>
</template>

<style scoped>
.pagination { display: flex; justify-content: center; align-items: center; gap: 8px; margin: var(--sp-8, 32px) 0 var(--sp-2, 8px); flex-wrap: nowrap; }
.page-btn { min-width: 42px; height: 42px; padding: 0 14px; border-radius: 13px; border: 1px solid var(--front-border);
  background: var(--front-card-bg); color: var(--front-text-secondary); font-size: 14px; font-weight: 700; cursor: pointer; transition: all .2s ease; white-space: nowrap; }
.page-btn:hover:not(:disabled) { border-color: var(--brand-primary); color: var(--brand-primary); transform: translateY(-2px); }
.page-btn.active { color: #fff; border-color: transparent; background: var(--brand-grad); box-shadow: 0 10px 24px rgba(124,92,246,.35); }
.page-btn:disabled { opacity: .4; cursor: not-allowed; }
.page-jump { display: inline-flex; align-items: center; gap: 6px; margin-left: 6px; }
.jump-label { color: var(--front-text-secondary); font-size: 13px; font-weight: 700; white-space: nowrap; }
.jump-input { width: 56px; height: 42px; padding: 0 8px; border-radius: 13px; border: 1px solid var(--front-border);
  background: var(--front-card-bg); color: var(--front-text); font-size: 14px; font-weight: 700; text-align: center; outline: none; }
.jump-input:focus { border-color: var(--brand-primary); }
.jump-input::-webkit-outer-spin-button, .jump-input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.jump-input[type=number] { -moz-appearance: textfield; appearance: textfield; }
.page-ellipsis { color: var(--front-text-secondary); font-weight: 700; padding: 0 2px; user-select: none; }

@media (max-width: 640px) {
  .pagination { gap: 5px; }
  .page-btn { min-width: 36px; height: 38px; padding: 0 8px; font-size: 13px; border-radius: 11px; }
  .nav-label { display: none; }
  .pagination { flex-wrap: wrap; }
  .page-jump { margin-left: 0; }
  .jump-input { width: 48px; height: 38px; font-size: 16px; border-radius: 11px; }
  .jump-label { display: none; }
}
</style>
