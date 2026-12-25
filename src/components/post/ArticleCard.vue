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
    <div class="article-card__cover">
      <img v-if="!coverFailed" :src="post.cover || randomCover(post)" alt="cover" loading="lazy" decoding="async" @error="coverFailed = true" />
      <div v-else class="cover-fallback" :style="{ background: grad(post.slug) }">
        <span>{{ post.title.replace(/^[【\[（(\s]+/, '').slice(0, 1) }}</span>
      </div>
      <a class="cover-cat" :href="`#/category/${encodeURIComponent(post.category)}`" @click.stop>📁 {{ term(post.category) }}</a>
      <span v-if="post.top" class="cover-badge">📌 {{ t('top') }}</span>
      <span class="cover-date">{{ post.date }}</span>
    </div>
    <div class="article-card__info">
      <div class="article-card__eyebrow">
        <span>{{ post.words }} {{ t('words') }}</span>
      </div>
      <h3 class="article-card__title">{{ post.title }}</h3>
      <p class="article-card__summary">{{ post.summary }}</p>
      <div class="article-card__footer">
        <span class="footer-author">
          <AuthorAvatar :size="22" :radius="6" />
          <span class="author-name">{{ t('authorName') }}</span>
        </span>
        <span class="card-tags">
          <span v-if="post.column" class="chip-row"><a class="tag-chip col" :href="`#/column/${encodeURIComponent(post.column)}`" @click.stop>📚 {{ term(post.column) }}</a></span>
          <span v-if="post.series" class="chip-row"><a class="tag-chip ser" :href="`#/series/${encodeURIComponent(post.series)}`" @click.stop>🧵 {{ term(post.series) }}</a></span>
          <span v-if="post.tags.length" class="chip-row"><a v-for="tag in post.tags.slice(0, 3)" :key="tag" class="tag-chip violet" :href="`#/tag/${encodeURIComponent(tag)}`" @click.stop>{{ term(tag) }}</a></span>
        </span>
      </div>
    </div>
  </article>
</template>

<style scoped>
.article-card {
  display: flex; flex-direction: column; height: 100%;
  background: var(--front-card-bg); border-radius: 22px; overflow: hidden;
  border: 1px solid var(--front-border-light);
  box-shadow: 0 10px 30px rgba(64,52,140,.08);
  cursor: pointer; transition: transform .25s ease, box-shadow .25s ease;
}
.article-card:hover { transform: translateY(-5px); box-shadow: 0 24px 48px rgba(64,52,140,.16); }
.article-card__cover {
  position: relative; aspect-ratio: 16 / 8.5; overflow: hidden; flex-shrink: 0;
  background: linear-gradient(135deg, rgba(91,108,255,.4), rgba(138,92,246,.4), rgba(255,154,98,.4));
  background-size: 200% 200%; animation: cover-shine 2.4s ease infinite;
}
@keyframes cover-shine { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
.article-card__cover img, .cover-fallback { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .55s ease; }
.article-card:hover .article-card__cover img { transform: scale(1.06); }
.cover-fallback { display: flex; align-items: center; justify-content: center; }
.cover-fallback span { font-size: 56px; font-weight: 800; color: rgba(255,255,255,.92); text-shadow: 0 6px 24px rgba(0,0,0,.25); }
.cover-badge, .cover-date {
  position: absolute; top: 12px; font-size: 11.5px; font-weight: 800; color: #fff;
  padding: 4px 11px; border-radius: 999px; backdrop-filter: blur(8px);
  background: rgba(20,16,48,.42); border: 1px solid rgba(255,255,255,.35);
}
.cover-badge { left: 12px; top: 46px; }
.cover-cat { position: absolute; left: 12px; top: 12px; z-index: 2; font-size: 12.5px; font-weight: 900; color: #fff;
  padding: 6px 14px; border-radius: 999px; text-decoration: none;
  background: linear-gradient(135deg, #5b6cff, #a855f7); box-shadow: 0 10px 24px rgba(124,92,246,.5);
  border: 1px solid rgba(255,255,255,.45); transition: transform .2s ease; }
.cover-cat:hover { transform: translateY(-2px) scale(1.04); }
.cover-date { right: 12px; font-weight: 700; letter-spacing: .04em; }
.article-card__info { flex: 1; display: flex; flex-direction: column; padding: 18px 20px 18px; min-width: 0; }
.article-card__eyebrow { display: flex; align-items: center; gap: 7px; font-size: var(--fs-mini); font-weight: 700; color: var(--front-text-muted); letter-spacing: .06em; }
.eyebrow-cat { color: var(--brand-primary); font-weight: 800; }
.eyebrow-cat:hover { text-decoration: underline; }
.article-card__title {
  font-size: 19px; font-weight: 800; line-height: 1.45; letter-spacing: -.01em;
  color: var(--front-text-title); margin: 8px 0;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
  transition: color .2s;
}
.article-card:hover .article-card__title { color: var(--brand-primary); }
.article-card__summary {
  font-size: 14px; line-height: 1.75; color: var(--front-text-secondary); margin-bottom: 16px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.article-card__footer {
  display: flex; flex-direction: column; gap: 10px;
  margin-top: auto; padding-top: 14px; border-top: 1px dashed var(--front-border);
  font-size: 13px; color: var(--front-text-muted);
}
.footer-author { display: inline-flex; align-items: center; gap: 8px; }
.author-name { font-weight: 700; color: var(--front-text-secondary); }
.card-tags { display: flex; flex-direction: column; gap: 6px; }
.chip-row { display: flex; gap: 6px; flex-wrap: wrap; }
.card-tags .tag-chip { white-space: normal; word-break: break-all; line-height: 1.45; }
.tag-chip.col { color: #fff; background: linear-gradient(135deg,#16a34a,#22c55e); border: 1px solid transparent; box-shadow: 0 3px 10px rgba(34,197,94,.35); }
.tag-chip.ser { color: #fff; background: linear-gradient(135deg,#d97706,#f59e0b); border: 1px solid transparent; box-shadow: 0 3px 10px rgba(245,158,11,.35); }
@media (max-width: 560px) {
  .article-card__cover { aspect-ratio: 16 / 9; }
  .article-card__info { padding: 16px 16px 18px; }
  .article-card__title { font-size: 17.5px; }
  .card-tags { flex-wrap: wrap; overflow: visible; }
  .card-tags .tag-chip { max-width: none; padding: 5px 11px; min-height: 34px; align-items: center; }
  .cover-cat { min-height: 36px; display: inline-flex; align-items: center; padding: 7px 14px; }

}
</style>
