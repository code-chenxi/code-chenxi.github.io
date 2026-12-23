<script setup>
import { computed } from 'vue'
import Icon from './Icon.vue'
import { term } from '../../i18n.js'

// 南丁格尔玫瑰图：每个条目角度相等，花瓣半径编码数量。
// 手写 SVG，不引图表库；点击花瓣/图例筛选，点击中心恢复全部。
const props = defineProps({
  items: { type: Array, required: true }, // [{ name, count }]
  active: { type: String, default: '' }, // '' 或 'all' 表示未筛选
  centerLabel: { type: String, default: '' },
  centerValue: { type: [String, Number], default: '' },
  hint: { type: String, default: '' },
  allLabel: { type: String, default: '全部' },
  allCount: { type: Number, default: null } // “全部”行计数，默认取各条目之和
})
const emit = defineEmits(['select', 'clear'])

const COLORS = ['#5b6cff', '#8b5cf6', '#67c23a', '#e6a23c', '#f0529e', '#13c2c2', '#fa541c', '#2f54eb']
const C = 160 // viewBox 320x320 的中心
const R_MIN = 46
const R_MAX = 118

const total = computed(() => props.items.reduce((s, x) => s + x.count, 0))
const hasActive = computed(() => props.active && props.active !== 'all')

const polar = (r, deg) => {
  const rad = ((deg - 90) * Math.PI) / 180
  return [C + r * Math.cos(rad), C + r * Math.sin(rad)]
}
const fmt = (n) => Math.round(n * 10) / 10

const petals = computed(() => {
  const n = props.items.length || 1
  const max = Math.max(...props.items.map((x) => x.count), 1)
  const slice = 360 / n
  const gap = Math.min(3, slice * 0.08)
  return props.items.map((item, i) => {
    const start = i * slice + gap / 2
    const end = (i + 1) * slice - gap / 2
    const mid = (start + end) / 2
    const r = R_MIN + (item.count / max) * (R_MAX - R_MIN)
    const [x1, y1] = polar(r, start)
    const [x2, y2] = polar(r, end)
    const large = end - start > 180 ? 1 : 0
    const [lx, ly] = polar(r + 20, mid)
    const [dx, dy] = polar(7, mid)
    return {
      ...item,
      color: COLORS[i % COLORS.length],
      percent: total.value ? Math.round((item.count / total.value) * 100) : 0,
      path: `M ${C} ${C} L ${fmt(x1)} ${fmt(y1)} A ${fmt(r)} ${fmt(r)} 0 ${large} 1 ${fmt(x2)} ${fmt(y2)} Z`,
      labelX: fmt(lx),
      labelY: fmt(ly),
      dx: fmt(dx - C),
      dy: fmt(dy - C)
    }
  })
})
</script>

<template>
  <div class="rose-card">
    <div class="rose-chart">
      <svg viewBox="0 0 320 320" role="img" :aria-label="centerLabel">
        <circle v-for="r in [70, 94, 118]" :key="r" :cx="C" :cy="C" :r="r" class="rose-grid" />
        <g v-for="p in petals" :key="p.name" class="rose-petal"
           :class="{ 'rose-petal--active': active === p.name, 'rose-petal--dim': hasActive && active !== p.name }"
           :style="{ '--dx': p.dx + 'px', '--dy': p.dy + 'px' }"
           @click="emit('select', p.name)">
          <title>{{ term(p.name) }} · {{ p.count }} ({{ p.percent }}%)</title>
          <path :d="p.path" :fill="p.color" />
          <text v-if="items.length <= 8" :x="p.labelX" :y="p.labelY" class="rose-petal__label" text-anchor="middle">
            {{ term(p.name) }} {{ p.count }}
          </text>
        </g>
        <g class="rose-center" @click="emit('clear')">
          <circle :cx="C" :cy="C" r="44" />
          <text :x="C" :y="C - 2" class="rose-center__value" text-anchor="middle">{{ centerValue }}</text>
          <text :x="C" :y="C + 18" class="rose-center__label" text-anchor="middle">{{ centerLabel }}</text>
        </g>
      </svg>
      <p v-if="hint" class="rose-hint">{{ hint }}</p>
    </div>
    <div class="rose-legend">
      <button type="button" class="rose-legend__row" :class="{ 'rose-legend__row--active': !hasActive }"
              @click="emit('clear')">
        <span class="rose-legend__dot" style="background: var(--el-color-primary)"></span>
        <span class="rose-legend__name rose-legend__name--all"><Icon name="grid" :size="14" /> {{ allLabel }}</span>
        <span class="rose-legend__bar"><i style="width: 100%; background: var(--el-color-primary)"></i></span>
        <span class="rose-legend__count">{{ allCount ?? total }}</span>
      </button>
      <button v-for="p in petals" :key="p.name" type="button" class="rose-legend__row"
              :class="{ 'rose-legend__row--active': active === p.name }"
              @click="emit('select', p.name)">
        <span class="rose-legend__dot" :style="{ background: p.color }"></span>
        <span class="rose-legend__name">{{ term(p.name) }}</span>
        <span class="rose-legend__bar"><i :style="{ width: p.percent + '%', background: p.color }"></i></span>
        <span class="rose-legend__count">{{ p.count }} · {{ p.percent }}%</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.rose-card { background: var(--front-card-bg); border-radius: 12px; padding: 20px 24px; margin-bottom: 20px; box-shadow: var(--front-shadow-sm); display: flex; align-items: center; gap: 28px; }
.rose-chart { flex: 0 0 320px; max-width: 100%; }
.rose-chart svg { width: 100%; height: auto; display: block; }
.rose-hint { text-align: center; font-size: 12px; color: var(--front-text-faint); margin: 2px 0 0; }
.rose-grid { fill: none; stroke: var(--front-border-light); stroke-dasharray: 3 4; }
.rose-petal { cursor: pointer; transition: opacity .25s, transform .25s; }
.rose-petal path { opacity: .88; transition: opacity .25s; }
.rose-petal:hover, .rose-petal--active { transform: translate(var(--dx), var(--dy)); }
.rose-petal:hover path, .rose-petal--active path { opacity: 1; }
.rose-petal--dim { opacity: .32; }
.rose-petal__label { font-size: 12px; font-weight: 600; fill: var(--front-text-secondary); pointer-events: none; }
.rose-center { cursor: pointer; }
.rose-center circle { fill: var(--front-card-bg); stroke: var(--front-border-light); }
.rose-center__value { font-size: 24px; font-weight: 700; fill: var(--front-text-title); font-variant-numeric: tabular-nums; }
.rose-center__label { font-size: 11px; fill: var(--front-text-muted); }
.rose-legend { flex: 1; min-width: 0; display: grid; grid-template-columns: repeat(2, 1fr); gap: 2px 14px; align-content: start; }
.rose-legend__row { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 9px; border: 1px solid transparent; border-radius: 8px; background: transparent; cursor: pointer; font: inherit; text-align: left; transition: background .2s, border-color .2s; }
.rose-legend__row:hover { background: var(--front-hover-bg); }
.rose-legend__row--active { background: var(--front-hover-bg); border-color: rgba(91, 108, 255, .3); }
.rose-legend__dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
.rose-legend__name--all { display: inline-flex; align-items: center; gap: 5px; }
.rose-legend__name { font-size: 14px; color: var(--front-text-body); min-width: 64px; }
.rose-legend__bar { flex: 1; height: 6px; border-radius: 3px; background: var(--front-soft-bg); overflow: hidden; }
.rose-legend__bar i { display: block; height: 100%; border-radius: 3px; transition: width .4s; }
.rose-legend__count { font-size: 12px; color: var(--front-text-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
@media (max-width: 768px) {
  .rose-card { flex-direction: column; padding: 16px; gap: 8px; }
  .rose-chart { flex: none; width: min(320px, 100%); }
  .rose-legend { width: 100%; }
}
</style>
