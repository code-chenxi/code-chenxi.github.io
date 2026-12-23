<script setup>
// 作者头像用 GitHub 头像（public/avatar.png，取自 github.com/code-chenxi），与网站 Logo 区分
defineProps({ size: { type: Number, default: 40 }, radius: { type: Number, default: 12 } })
</script>

<template>
  <img
    class="author-avatar"
    src="/avatar.png"
    :width="size"
    :height="size"
    :style="{ borderRadius: radius + 'px' }"
    alt="Lin Chenxi"
    loading="lazy"
  />
</template>

<style scoped>
.author-avatar { display: block; object-fit: cover; flex-shrink: 0; background: var(--front-soft-bg); }
</style>
