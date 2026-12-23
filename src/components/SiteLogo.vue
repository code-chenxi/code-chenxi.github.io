<script setup>
// 站点 Logo：晨曦日出——渐变天空、升起的太阳与地平线，替代原来的「晨」字块
defineProps({ size: { type: Number, default: 32 }, radius: { type: Number, default: 9 } })
</script>

<template>
  <svg class="site-logo" :width="size" :height="size" viewBox="0 0 64 64" role="img" aria-label="林晨曦的部落阁">
    <defs>
      <linearGradient id="logo-sky" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#409eff" />
        <stop offset=".55" stop-color="#6366f1" />
        <stop offset="1" stop-color="#a855f7" />
      </linearGradient>
      <linearGradient id="logo-sun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#fde68a" />
        <stop offset="1" stop-color="#f59e0b" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" :rx="radius" fill="url(#logo-sky)" />
    <g stroke="#fde68a" stroke-width="3" stroke-linecap="round">
      <path d="M32 10v5M14.5 17.5l3.5 3.5M49.5 17.5L46 21M9 32h5M50 32h5" />
    </g>
    <path d="M18 42a14 14 0 0 1 28 0z" fill="url(#logo-sun)" />
    <path d="M10 47h44M16 53h32" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".92" />
  </svg>
</template>

<style scoped>
.site-logo { display: block; flex-shrink: 0; }
</style>
