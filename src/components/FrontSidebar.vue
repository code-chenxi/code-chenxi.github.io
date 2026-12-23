<script setup>
import { posts, categories, tags, site } from '../posts.js'
import { t } from '../i18n.js'
import SocialIcon from './SocialIcon.vue'
</script>

<template>
  <aside class="front-sidebar">
    <!-- 作者信息卡：沿用原站 FrontSidebar 的结构 -->
    <div class="sidebar-card author-card">
      <div class="author-card__avatar-wrap">
        <div class="author-card__avatar">晨</div>
      </div>
      <div class="author-card__name-row">
        <h3 class="author-card__name">{{ site.author }}</h3>
        <span class="author-card__status is-online"><i class="dot"></i>{{ t('online') }}</span>
      </div>
      <p class="author-card__job">{{ site.job }}</p>
      <p class="author-card__location">📍 {{ t('location') }}</p>
      <p class="author-card__bio">{{ site.bio }}</p>
      <div class="author-card__stats">
        <a class="author-card__stat" href="#/archive">
          <span class="author-card__stat-num">{{ posts.length }}</span>
          <span class="author-card__stat-label">{{ t('posts') }}</span>
        </a>
        <div class="author-card__stat-divider"></div>
        <a class="author-card__stat" href="#/category">
          <span class="author-card__stat-num">{{ categories.length }}</span>
          <span class="author-card__stat-label">{{ t('categories') }}</span>
        </a>
        <div class="author-card__stat-divider"></div>
        <a class="author-card__stat" href="#/tag">
          <span class="author-card__stat-num">{{ tags.length }}</span>
          <span class="author-card__stat-label">{{ t('tags') }}</span>
        </a>
      </div>
      <div class="author-card__social">
        <a class="social-link social-link--github" :href="site.github" target="_blank" rel="noopener" title="GitHub"><SocialIcon type="github" /></a>
        <a class="social-link social-link--gitee" :href="site.gitee" target="_blank" rel="noopener" title="Gitee"><SocialIcon type="gitee" /></a>
      </div>
    </div>

    <!-- 公告 -->
    <div class="sidebar-card notice-card">
      <div class="sidebar-card__title">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#e6a23c"><path d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6v-5c0-3.1-1.6-5.6-4.5-6.3V4a2.5 2.5 0 1 0-5 0v.7C6.6 5.4 5 7.9 5 11v5l-2 2v1h18v-1z"/></svg>
        <span>{{ t('notice') }}</span>
      </div>
      <p class="notice-item">{{ t('noticeText') }}</p>
    </div>

    <!-- 分类 -->
    <div class="sidebar-card">
      <div class="sidebar-card__title">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#409eff"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>
        <span>{{ t('categories') }}</span>
      </div>
      <a v-for="c in categories" :key="c.name" class="cat-row" :href="`#/category/${encodeURIComponent(c.name)}`">
        <span>{{ c.name }}</span>
        <span class="cat-count">{{ c.count }}</span>
      </a>
    </div>

    <!-- 标签 -->
    <div class="sidebar-card">
      <div class="sidebar-card__title">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#8b5cf6"><path d="M21.4 11.6l-9-9A2 2 0 0 0 11 2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 .6 1.4l9 9a2 2 0 0 0 2.8 0l7-7a2 2 0 0 0 0-2.8zM6.5 8A1.5 1.5 0 1 1 8 6.5 1.5 1.5 0 0 1 6.5 8z"/></svg>
        <span>{{ t('tags') }}</span>
      </div>
      <div class="tag-cloud">
        <a v-for="t in tags" :key="t.name" class="tag-chip violet" :href="`#/tag/${encodeURIComponent(t.name)}`">{{ t.name }} · {{ t.count }}</a>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.author-card { text-align: center; }
.author-card__avatar-wrap { display: flex; justify-content: center; margin-bottom: 12px; }
.author-card__avatar {
  width: 84px; height: 84px; border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #6366f1 60%, #8b5cf6);
  color: #fff; font-size: 34px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.35);
}
.author-card__name-row { display: flex; align-items: center; justify-content: center; gap: 8px; }
.author-card__name { font-size: 18px; color: var(--front-text-title); }
.author-card__status { font-size: 12px; color: var(--front-text-muted); display: inline-flex; align-items: center; gap: 4px; }
.author-card__status .dot { width: 7px; height: 7px; border-radius: 50%; background: #c0c4cc; display: inline-block; }
.author-card__status.is-online { color: #67c23a; }
.author-card__status.is-online .dot { background: #67c23a; }
.author-card__job { font-size: 13px; color: var(--front-text-secondary); margin-top: 6px; }
.author-card__location { font-size: 13px; color: var(--front-text-muted); margin-top: 4px; }
.author-card__bio { font-size: 13px; color: var(--front-text-secondary); line-height: 1.7; margin-top: 10px; }
.author-card__stats { display: flex; align-items: center; justify-content: center; margin-top: 16px; padding-top: 16px; border-top: 1px solid var(--front-border-light); }
.author-card__stat { flex: 1; display: flex; flex-direction: column; gap: 2px; cursor: pointer; }
.author-card__stat-num { font-size: 18px; font-weight: 700; color: var(--front-text-title); }
.author-card__stat-label { font-size: 12px; color: var(--front-text-muted); }
.author-card__stat:hover .author-card__stat-num { color: var(--el-color-primary); }
.author-card__stat-divider { width: 1px; height: 28px; background: var(--front-border-light); }
.author-card__social { display: flex; justify-content: center; gap: 12px; margin-top: 16px; }
.notice-item { font-size: 13.5px; color: var(--front-text-secondary); line-height: 1.8; }
.cat-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 10px; border-radius: 8px; font-size: 14px; color: var(--front-text-secondary);
  transition: all 0.2s;
}
.cat-row:hover { background: var(--front-hover-bg); color: var(--el-color-primary); }
.cat-count { font-size: 12px; background: var(--front-soft-bg); padding: 1px 8px; border-radius: 999px; color: var(--front-text-muted); }
.tag-cloud { display: flex; flex-wrap: wrap; gap: 8px; }
</style>
