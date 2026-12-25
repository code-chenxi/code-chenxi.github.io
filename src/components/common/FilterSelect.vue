<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { term } from '../../i18n.js'

const props = defineProps({
  label: { type: String, required: true },
  items: { type: Array, default: () => [] },
  modelValue: { type: String, default: '' },
  allLabel: { type: String, default: '全部' }
})
const emit = defineEmits(['update:modelValue'])
const open = ref(false)
const root = ref(null)
const active = computed(() => props.modelValue)
function pick(v) {
  emit('update:modelValue', v)
  open.value = false
}
function onDoc(e) {
  if (root.value && !root.value.contains(e.target)) open.value = false
}
function onKey(e) {
  if (e.key === 'Escape') open.value = false
  if ((e.key === 'Enter' || e.key === ' ') && e.target === root.value?.querySelector('button')) {
    e.preventDefault()
    open.value = !open.value
  }
}
onMounted(() => document.addEventListener('click', onDoc))
onUnmounted(() => document.removeEventListener('click', onDoc))
</script>

<template>
  <div ref="root" class="filter-select" :class="{ open, chosen: active }" @keydown="onKey">
    <button type="button" class="filter-select__btn" aria-haspopup="listbox" :aria-expanded="open" @click="open = !open">
      <span class="filter-select__label">{{ label }}</span>
      <span class="filter-select__value">{{ active ? term(active) : allLabel }}</span>
      <span class="filter-select__chev">▾</span>
    </button>
    <Transition name="fs-pop">
      <ul v-if="open" class="filter-select__panel" role="listbox">
        <li>
          <button type="button" role="option" :aria-selected="!active" :class="{ selected: !active }" @click="pick('')">
            {{ allLabel }}<span v-if="!active" class="tick">✓</span>
          </button>
        </li>
        <li v-for="v in items" :key="v">
          <button type="button" role="option" :aria-selected="active === v" :class="{ selected: active === v }" @click="pick(v)">
            {{ term(v) }}<span v-if="active === v" class="tick">✓</span>
          </button>
        </li>
      </ul>
    </Transition>
  </div>
</template>

<style scoped>
.filter-select { position: relative; }
.filter-select__btn {
  display: inline-flex; align-items: center; gap: 9px; cursor: pointer;
  background: var(--front-card-bg); border: 1px solid var(--front-border-light);
  border-radius: 999px; padding: 9px 16px; font-size: 13.5px; font-weight: 800;
  color: var(--front-text-title); box-shadow: 0 6px 18px rgba(15,23,42,.07);
  transition: all .2s ease;
}
.filter-select__btn:hover { border-color: rgba(124,92,246,.5); transform: translateY(-1px); }
.filter-select.chosen .filter-select__btn {
  color: #fff; border-color: transparent;
  background: linear-gradient(135deg, #5b6cff, #a855f7);
  box-shadow: 0 10px 24px rgba(124,92,246,.38);
}
.filter-select__value { font-weight: 700; opacity: .85; }
.filter-select__chev { font-size: 11px; transition: transform .25s ease; }
.filter-select.open .filter-select__chev { transform: rotate(180deg); }
.filter-select__panel {
  position: absolute; top: calc(100% + 10px); left: 0; z-index: 60; min-width: 190px;
  margin: 0; padding: 8px; list-style: none; border-radius: 18px;
  background: color-mix(in srgb, var(--front-card-bg) 88%, transparent);
  backdrop-filter: blur(18px) saturate(1.4); -webkit-backdrop-filter: blur(18px) saturate(1.4);
  border: 1px solid var(--front-border-light);
  box-shadow: 0 24px 50px rgba(15,23,42,.18), 0 4px 12px rgba(15,23,42,.08);
  max-height: 320px; overflow-y: auto;
}
.filter-select__panel button {
  display: flex; align-items: center; justify-content: space-between; gap: 14px;
  width: 100%; text-align: left; border: none; background: transparent; cursor: pointer;
  padding: 10px 14px; border-radius: 12px; font-size: 14px; font-weight: 650;
  color: var(--front-text-body); transition: all .15s ease; white-space: nowrap;
}
.filter-select__panel button:hover { background: rgba(124,92,246,.12); color: var(--brand-primary); transform: translateX(2px); }
.filter-select__panel button.selected {
  color: #fff; background: linear-gradient(135deg, #5b6cff, #a855f7);
  box-shadow: 0 8px 20px rgba(124,92,246,.35);
}
.tick { font-weight: 900; }
.fs-pop-enter-active, .fs-pop-leave-active { transition: all .18s ease; transform-origin: top left; }
.fs-pop-enter-from, .fs-pop-leave-to { opacity: 0; transform: translateY(-6px) scale(.97); }
@media (max-width: 640px) {
  .filter-select { flex: 1 1 calc(50% - 8px); }
  .filter-select__btn { width: 100%; justify-content: space-between; min-height: 44px; padding: 10px 14px; min-width: 0; }
  .filter-select__label { flex-shrink: 0; }
  .filter-select__value { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .filter-select__panel { min-width: 0; width: max(100%, 180px); max-width: calc(100vw - 32px); }
  .filter-select__panel button { padding: 12px 14px; }
}
</style>
