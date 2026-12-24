<script setup>
import { posts, categories, tags, site } from '../../posts.js'
import { t, term } from '../../i18n.js'
import { computed } from 'vue'
import SocialIcon from '../common/SocialIcon.vue'
const shownCats = computed(() => [...categories].sort((a,b)=>b.count-a.count))
import AuthorAvatar from '../common/AuthorAvatar.vue'
import Icon from '../common/Icon.vue'
import MomentCard from '../common/MomentCard.vue'
defineProps({ showMoments: { type: Boolean, default: false } })
</script>

<template>
  <aside class="front-sidebar">
    <MomentCard v-if="showMoments" />
    <!-- 作者信息卡：沿用原站 FrontSidebar 的结构 -->
    <div class="sidebar-card author-card">
      <div class="author-card__avatar-wrap">
        <AuthorAvatar :size="84" :radius="22" />
      </div>
      <div class="author-card__name-row">
        <h3 class="author-card__name">{{ t('authorName') }}</h3>
        <span class="author-card__status is-online"><i class="dot"></i>{{ t('online') }}</span>
      </div>
      <p class="author-card__job">{{ t('job') }}</p>
      <p class="author-card__location">📍 {{ t('location') }}</p>
      <p class="author-card__bio">{{ t('bio') }}</p>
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
        <a class="social-link social-link--mail" :href="`mailto:${site.email}`" :title="site.email"><SocialIcon type="mail" /></a>
        <a class="social-link social-link--gitee" :href="site.gitee" target="_blank" rel="noopener" title="Gitee"><SocialIcon type="gitee" /></a>
      </div>
    </div>


    <!-- 公告 -->
    <div class="sidebar-card notice-card">
      <div class="sidebar-card__title notice-title">
        <span>📣</span>
        <span>{{ t('notice') }}</span>
      </div>
      <p class="notice-item">{{ t('noticeText') }}</p>
      <div class="notice-welcome">{{ t('noticeWelcome') }}</div>
      <div class="notice-links">
        <a href="#/music">🎵 {{ t('music') }}</a>
        <a href="#/news">📰 {{ t('aiNews') }}</a>
        <a href="#/moment">💭 {{ t('moment') }}</a>
      </div>
    </div>

    <!-- 分类 -->
    <div class="sidebar-card">
      <div class="sidebar-card__title">
        <Icon name="grid" :size="18" />
        <span>{{ t('categories') }}</span>
      </div>
      <a v-for="c in shownCats" :key="c.name" class="cat-row" :href="`#/category/${encodeURIComponent(c.name)}`">
        <span>{{ term(c.name) }}</span>
        <span class="cat-count">{{ c.count }}</span>
      </a>
    </div>

    <!-- 标签 -->
    <div class="sidebar-card">
      <div class="sidebar-card__title">
        <Icon name="tag" :size="18" />
        <span>{{ t('tags') }}</span>
      </div>
      <div class="tag-cloud">
        <a v-for="t in tags" :key="t.name" class="tag-chip violet" :href="`#/tag/${encodeURIComponent(t.name)}`">{{ term(t.name) }}<span class="tag-chip__count">{{ t.count }}</span></a>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.author-card { text-align: center; }
.author-card__avatar-wrap { display: flex; justify-content: center; margin-bottom: 12px; }
.author-card__avatar {
  width: 84px; height: 84px; border-radius: 50%;
  background: linear-gradient(135deg, #5b6cff, #8a5cf6 60%, #8b5cf6);
  color: #fff; font-size: 34px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 16px rgba(91, 108, 255, 0.35);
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
.author-card__stat:hover .author-card__stat-num { color: var(--brand-primary); }
.author-card__stat-divider { width: 1px; height: 28px; background: var(--front-border-light); }
.author-card__social { display: flex; justify-content: center; gap: 12px; margin-top: 16px; }
.notice-item { font-size: 13.5px; color: var(--front-text-secondary); line-height: 1.8; }
.cat-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 8px 10px; border-radius: 8px; font-size: 14px; color: var(--front-text-secondary);
  transition: all 0.2s;
}
.cat-row:hover { background: var(--front-hover-bg); color: var(--brand-primary); }
.cat-count { font-size: 12px; background: var(--front-soft-bg); padding: 1px 8px; border-radius: 999px; color: var(--front-text-muted); }
.tag-cloud { display: flex; flex-wrap: wrap; gap: 8px; }

.notice-links { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
.notice-links a { flex: 1; text-align: center; padding: 9px 6px; border-radius: 12px; font-size: 13px; font-weight: 800;
  color: var(--front-text-secondary); background: var(--front-soft-bg); border: 1px solid var(--front-border-light);
  text-decoration: none; white-space: nowrap; transition: all .2s; }
.notice-links a:hover { color: var(--brand-primary); transform: translateY(-2px); }
.tag-chip__count { margin-left: 6px; font-size: 11px; font-weight: 600; opacity: .62; }
.notice-title { font-size: 17px; font-weight: 900; }
.notice-welcome { margin-top: 14px; padding: 11px 14px; border-radius: 12px; text-align: center;
  font-size: 13.5px; font-weight: 800; color: #6d4ce0;
  background: linear-gradient(120deg, rgba(91,108,255,.14), rgba(255,154,98,.16));
  border: 1px solid rgba(138,92,246,.22); }
</style>
