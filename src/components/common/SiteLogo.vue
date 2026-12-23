<script setup>
// 站点 Logo：晨曦——深蓝夜空里升起的金色太阳与三道地平线
defineProps({ size: { type: Number, default: 32 }, radius: { type: Number, default: 14 } })
</script>

<template>
  <svg class="site-logo" :width="size" :height="size" viewBox="0 0 64 64" role="img" aria-label="林晨曦的部落阁">
    <defs>
      <linearGradient id="logo-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0b1e3f" />
        <stop offset=".58" stop-color="#1d3a7a" />
        <stop offset="1" stop-color="#3b5bb5" />
      </linearGradient>
      <linearGradient id="logo-sun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffe9a8" />
        <stop offset=".55" stop-color="#ffb340" />
        <stop offset="1" stop-color="#ff7a45" />
      </linearGradient>
      <clipPath id="logo-clip"><rect width="64" height="64" :rx="radius" /></clipPath>
    </defs>
    <g clip-path="url(#logo-clip)">
      <rect width="64" height="64" fill="url(#logo-sky)" />
      <circle cx="14" cy="13" r="1.6" fill="#fff" opacity=".85" />
      <circle cx="50" cy="10" r="1.3" fill="#fff" opacity=".7" />
      <circle cx="42" cy="18" r="1" fill="#fff" opacity=".55" />
      <circle cx="22" cy="20" r="1" fill="#fff" opacity=".5" />
      <circle cx="32" cy="40" r="13" fill="url(#logo-sun)" />
      <path d="M0 44 Q16 38 32 44 T64 44 V64 H0 Z" fill="#12275c" />
      <path d="M0 50 Q16 45 32 50 T64 50 V64 H0 Z" fill="#0a1a42" />
      <path d="M14 55h36" stroke="#7dd3fc" stroke-width="2.6" stroke-linecap="round" opacity=".8" />
    </g>
  </svg>
</template>

<style scoped>
.site-logo { display: block; flex-shrink: 0; }
</style>
