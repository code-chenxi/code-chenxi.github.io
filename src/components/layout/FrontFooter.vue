<script setup>
import { site } from '../../posts.js'
import { t } from '../../i18n.js'
const year = new Date().getFullYear()
</script>

<template>
  <footer class="front-footer">
    <div class="front-footer__inner">
      <p class="front-footer__name">{{ t('siteName') }}</p>
      <p class="front-footer__meta">© {{ year }} {{ t('authorName') }} · {{ t('footerBuilt') }}</p>
      <p class="front-footer__links">
        <a href="#/">{{ t('home') }}</a><span>·</span>
        <a href="#/archive">{{ t('archive') }}</a><span>·</span>
        <a href="#/about">{{ t('about') }}</a><span>·</span>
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
