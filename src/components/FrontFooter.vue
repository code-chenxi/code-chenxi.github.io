<script setup>
import { site } from '../posts.js'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="front-footer">
    <div class="front-footer__inner">
      <p class="front-footer__name">{{ site.name }}</p>
      <p class="front-footer__meta">© {{ year }} {{ site.author }} · 用 Vue 3 + Markdown 构建，托管于 GitHub Pages</p>
      <p class="front-footer__links">
        <a href="#/">首页</a><span>·</span>
        <a href="#/archive">归档</a><span>·</span>
        <a href="#/about">关于</a><span>·</span>
        <a :href="site.github" target="_blank" rel="noopener">GitHub</a>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.front-footer {
  border-top: 1px solid var(--front-border-light);
  background: var(--front-card-bg);
  padding: 28px 16px 34px; text-align: center;
}
.front-footer__name { font-size: 15px; font-weight: 700; color: var(--el-color-primary); letter-spacing: 1px; }
.front-footer__meta { font-size: 13px; color: var(--front-text-muted); margin-top: 8px; }
.front-footer__links { margin-top: 10px; font-size: 13px; color: var(--front-text-faint); display: flex; gap: 8px; justify-content: center; }
.front-footer__links a { color: var(--front-text-secondary); }
.front-footer__links a:hover { color: var(--el-color-primary); }
</style>
