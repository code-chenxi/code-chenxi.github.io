<script setup>
import { t, term } from '../i18n.js'
import { computed } from 'vue'
import { posts, randomCover } from '../posts.js'
import AuthorAvatar from '../components/AuthorAvatar.vue'

const props = defineProps({ slug: { type: String, required: true } })
const idx = computed(() => posts.findIndex((p) => p.slug === props.slug))
const post = computed(() => posts[idx.value])
const prev = computed(() => posts[idx.value + 1])
const next = computed(() => posts[idx.value - 1])
async function onBodyClick(e) {
  const btn = e.target.closest('.code-copy')
  if (!btn) return
  try { await navigator.clipboard.writeText(decodeURIComponent(btn.dataset.code)) } catch (err) {}
  btn.textContent = '已复制 ✓'
  setTimeout(() => (btn.textContent = '复制'), 1600)
}
</script>

<template>
  <div v-if="post" class="post-card">
    <h1 class="post-title">{{ post.title }}</h1>
    <div class="post-meta">
      <AuthorAvatar :size="24" :radius="7" />
      <span>{{ t('authorName') }}</span>
      <span class="dot-sep">·</span>
      <span>{{ post.date }}</span>
      <span class="dot-sep">·</span>
      <a class="meta-link" :href="`#/category/${encodeURIComponent(post.category)}`">{{ term(post.category) }}</a>
      <span class="dot-sep">·</span>
      <span>{{ post.words }} {{ t('words') }}</span>
    </div>
    <img class="post-cover" :src="post.cover || randomCover(post)" alt="cover" @error="$event.target.style.display = 'none'" />
    <div class="md-body" v-html="post.html" @click="onBodyClick"></div>
    <div v-if="post.tags.length" class="post-tags">
      <a v-for="tag in post.tags" :key="tag" class="tag-chip violet" :href="`#/tag/${encodeURIComponent(tag)}`"># {{ term(tag) }}</a>
    </div>
    <div class="post-nav">
      <a v-if="prev" class="post-nav__item" :href="`#/post/${prev.slug}`">
        <small>{{ t('prev') }}</small><span>{{ prev.title }}</span>
      </a>
      <span v-else class="post-nav__item empty"></span>
      <a v-if="next" class="post-nav__item right" :href="`#/post/${next.slug}`">
        <small>{{ t('next') }}</small><span>{{ next.title }}</span>
      </a>
    </div>
  </div>
  <div v-else class="empty-tip">{{ t('postNotFound') }}<a href="#/" style="color: var(--el-color-primary)">{{ t('backHome') }}</a>{{ t('look') }}</div>
</template>

<style scoped>
.post-card {
  background: var(--front-card-bg); border-radius: 12px; padding: 36px 40px;
  box-shadow: var(--front-shadow-sm);
}
.post-title { font-size: 27px; font-weight: 700; color: var(--front-text-title); line-height: 1.4; }
.post-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 16px 0 24px; padding-bottom: 20px; border-bottom: 1px solid var(--front-border-light); font-size: 13.5px; color: var(--front-text-muted); }
.mini-avatar {
  width: 26px; height: 26px; border-radius: 50%; color: #fff; font-size: 13px;
  background: linear-gradient(135deg, #409eff, #6366f1);
  display: inline-flex; align-items: center; justify-content: center;
}
.meta-link { color: var(--el-color-primary); }
.post-cover { width: 100%; max-height: 360px; object-fit: cover; border-radius: 12px; margin-bottom: 24px; }
.post-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 32px; }
.post-nav { display: flex; gap: 16px; margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--front-border-light); }
.post-nav__item { flex: 1; display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border-radius: 10px; background: var(--front-soft-bg); transition: all 0.2s; min-width: 0; }
.post-nav__item small { font-size: 12px; color: var(--front-text-muted); }
.post-nav__item span { font-size: 14px; font-weight: 600; color: var(--front-text-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.post-nav__item:hover { background: var(--front-hover-bg); }
.post-nav__item.right { text-align: right; }
.post-nav__item.empty { background: transparent; }
@media (max-width: 768px) {
  .post-card { padding: 24px 18px; }
  .post-title { font-size: 22px; }
  .post-nav { flex-direction: column; }
}
</style>
