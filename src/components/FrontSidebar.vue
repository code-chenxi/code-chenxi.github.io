<script setup>
import { posts, categories, tags, site } from '../posts.js'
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
        <span class="author-card__status is-online"><i class="dot"></i>在线</span>
      </div>
      <p class="author-card__job">{{ site.job }}</p>
      <p class="author-card__location">📍 {{ site.location }}</p>
      <p class="author-card__bio">{{ site.bio }}</p>
      <div class="author-card__stats">
        <a class="author-card__stat" href="#/archive">
          <span class="author-card__stat-num">{{ posts.length }}</span>
          <span class="author-card__stat-label">文章</span>
        </a>
        <div class="author-card__stat-divider"></div>
        <a class="author-card__stat" href="#/category">
          <span class="author-card__stat-num">{{ categories.length }}</span>
          <span class="author-card__stat-label">分类</span>
        </a>
        <div class="author-card__stat-divider"></div>
        <a class="author-card__stat" href="#/tag">
          <span class="author-card__stat-num">{{ tags.length }}</span>
          <span class="author-card__stat-label">标签</span>
        </a>
      </div>
      <div class="author-card__social">
        <a class="social-link" :href="site.github" target="_blank" rel="noopener" title="GitHub">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55v-2.15c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 1.28.41.36.78 1.06 0 2.15 0 .3.21.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" transform="scale(0.92) translate(1,0)"/></svg>
        </a>
        <a class="social-link" :href="site.gitee" target="_blank" rel="noopener" title="Gitee">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="#c71d23"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm4.9 7.1h-3.4a1 1 0 0 0-1 1v1.2a1 1 0 0 0 1 1h2.2a4.6 4.6 0 0 1-4.2 3.4 4.7 4.7 0 0 1-4.7-4.7A4.7 4.7 0 0 1 11.5 6.3a4.6 4.6 0 0 1 3.2 1.3 1 1 0 0 0 1.4 0l.7-.7a1 1 0 0 0 0-1.4A7.4 7.4 0 0 0 11.5 3.4a7.6 7.6 0 0 0-7.6 7.6 7.6 7.6 0 0 0 7.6 7.6 7.4 7.4 0 0 0 7.4-7.4V10a1 1 0 0 0-1-.9z" transform="scale(0.95)"/></svg>
        </a>
      </div>
    </div>

    <!-- 公告 -->
    <div class="sidebar-card notice-card">
      <div class="sidebar-card__title">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#e6a23c"><path d="M12 22a2.5 2.5 0 0 0 2.5-2.5h-5A2.5 2.5 0 0 0 12 22zm7-6v-5c0-3.1-1.6-5.6-4.5-6.3V4a2.5 2.5 0 1 0-5 0v.7C6.6 5.4 5 7.9 5 11v5l-2 2v1h18v-1z"/></svg>
        <span>公告</span>
      </div>
      <p class="notice-item">博客刚搬到 GitHub Pages，文章陆续补齐中。</p>
    </div>

    <!-- 分类 -->
    <div class="sidebar-card">
      <div class="sidebar-card__title">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="#409eff"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>
        <span>分类</span>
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
        <span>标签</span>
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
.social-link {
  width: 34px; height: 34px; border-radius: 50%; background: var(--front-soft-bg);
  display: inline-flex; align-items: center; justify-content: center; color: var(--front-text-title);
  transition: all 0.2s;
}
.social-link:hover { transform: translateY(-2px); box-shadow: var(--front-shadow-sm); }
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
