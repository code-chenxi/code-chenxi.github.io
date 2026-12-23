<script setup>
import { t, term } from '../../i18n.js'
import AuthorAvatar from '../common/AuthorAvatar.vue'
import { randomCover } from '../../posts.js'
import { ref } from 'vue'
const coverFailed = ref(false)
const props = defineProps({ post: { type: Object, required: true } })
const openPost = () => { location.hash = `#/post/${props.post.slug}` }
const gradients = [
  'linear-gradient(135deg,#5b6cff,#8a5cf6)',
  'linear-gradient(135deg,#12b7f5,#5b6cff)',
  'linear-gradient(135deg,#8b5cf6,#ec4899)',
  'linear-gradient(135deg,#10b981,#06b6d4)',
  'linear-gradient(135deg,#f97316,#e6a23c)'
]
function grad(slug) {
  let h = 0
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return gradients[h % gradients.length]
}
</script>

<template>
  <article class="article-card" @click="openPost">
    <div class="article-card__body">
      <div class="article-card__info">
        <div class="article-card__meta">
          <span v-if="post.top" class="meta-tag top">{{ t('top') }}</span>
          <a class="meta-tag cat" :href="`#/category/${encodeURIComponent(post.category)}`" @click.stop>{{ term(post.category) }}</a>
          <h3 class="article-card__title">{{ post.title }}</h3>
        </div>
        <p class="article-card__summary">{{ post.summary }}</p>
        <div class="article-card__footer">
          <AuthorAvatar :size="22" :radius="6" />
          <span class="author-name">{{ t('authorName') }}</span>
          <span class="article-date">{{ post.date }}</span>
          <span class="dot-sep">·</span>
          <span class="article-date">{{ post.words }} {{ t('words') }}</span>
          <span class="card-tags">
            <a v-if="post.column" class="tag-chip col" :href="`#/column/${encodeURIComponent(post.column)}`" @click.stop>📚 {{ term(post.column) }}</a>
            <a v-if="post.series" class="tag-chip ser" :href="`#/series/${encodeURIComponent(post.series)}`" @click.stop>🧵 {{ term(post.series) }}</a>
            <a v-for="tag in post.tags" :key="tag" class="tag-chip violet" :href="`#/tag/${encodeURIComponent(tag)}`" @click.stop>{{ term(tag) }}</a>
          </span>
        </div>
      </div>
      <div class="article-card__cover">
        <img v-if="!coverFailed" :src="post.cover || randomCover(post)" alt="cover" loading="lazy" @error="coverFailed = true" />
        <div v-else class="cover-fallback" :style="{ background: grad(post.slug) }">
          <span>{{ post.title.replace(/^[【\[（(\s]+/, '').slice(0, 1) }}</span>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.article-card {
  background: var(--front-card-bg, #fff); border-radius: 12px; padding: 20px;
  box-shadow: var(--front-shadow-sm); transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer; margin-bottom: 16px;
}
.article-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px var(--front-shadow-color); }
.article-card__body { display: flex; gap: 20px; }
.article-card__info { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.article-card__meta { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; flex-wrap: wrap; }
.meta-tag { font-size: 12px; padding: 2px 8px; border-radius: 4px; font-weight: 500; flex-shrink: 0; }
.meta-tag.top { color: #f56c6c; border: 1px solid #fbc4c4; background: #fef0f0; }
[data-theme='dark'] .meta-tag.top { background: #3a2326; border-color: #6b3438; }
.meta-tag.cat { color: var(--front-tint-blue-text); background: var(--front-tint-blue); }
.article-card__title { font-size: 17px; font-weight: 600; color: var(--front-text-title); line-height: 1.4; }
.article-card:hover .article-card__title { color: var(--el-color-primary); }
.article-card__summary {
  font-size: 14px; color: var(--front-text-secondary); line-height: 1.75; flex: 1;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.article-card__footer { display: flex; align-items: center; gap: 8px; margin-top: 14px; font-size: 13px; color: var(--front-text-muted); flex-wrap: wrap; }
.mini-avatar {
  width: 24px; height: 24px; border-radius: 50%; color: #fff; font-size: 12px;
  background: linear-gradient(135deg, #5b6cff, #8a5cf6);
  display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.author-name { color: var(--front-text-secondary); }
.dot-sep { color: var(--front-text-faint); }
.card-tags { display: inline-flex; gap: 6px; margin-left: auto; flex-wrap: wrap; }
.article-card__cover { width: 200px; flex-shrink: 0; border-radius: 14px; overflow: hidden; background: linear-gradient(135deg, rgba(91,108,255,.35), rgba(138,92,246,.35), rgba(255,154,98,.35)); background-size: 200% 200%; animation: cover-shine 2.2s ease infinite; }
@keyframes cover-shine { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
.article-card__cover img, .cover-fallback {
  width: 100%; height: 100%; min-height: 120px; object-fit: cover; border-radius: 10px; display: block;
}
.cover-fallback { display: flex; align-items: center; justify-content: center; }
.cover-fallback span { font-size: 44px; font-weight: 700; color: rgba(255, 255, 255, 0.9); }
@media (max-width: 768px) {
  .article-card { padding: 16px; }
  .article-card__body { flex-direction: column-reverse; gap: 14px; }
  .article-card__cover { width: 100%; }
  .article-card__cover img, .cover-fallback { height: 150px; }
  .card-tags { margin-left: 0; }
}
.tag-chip.col { color: #15803d; background: rgba(34,197,94,.12); border: 1px solid rgba(34,197,94,.4); }
.tag-chip.ser { color: #b45309; background: rgba(245,158,11,.12); border: 1px dashed rgba(245,158,11,.55); }
</style>
