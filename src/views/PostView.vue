<script setup>
import { t, term } from '../i18n.js'
import { computed, ref } from 'vue'
import { posts, randomCover } from '../posts.js'
import AuthorAvatar from '../components/AuthorAvatar.vue'

const props = defineProps({ slug: { type: String, required: true } })
const idx = computed(() => posts.findIndex((p) => p.slug === props.slug))
const post = computed(() => posts[idx.value])
const prev = computed(() => posts[idx.value + 1])
const next = computed(() => posts[idx.value - 1])
function jump(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
const lightbox = ref('')
async function onBodyClick(e) {
  if (e.target.tagName === 'IMG') { lightbox.value = e.target.src; return }
  const btn = e.target.closest('.code-copy')
  if (!btn) return
  try { await navigator.clipboard.writeText(decodeURIComponent(btn.dataset.code)) } catch (err) {}
  btn.textContent = '已复制 ✓'
  setTimeout(() => (btn.textContent = '复制'), 1600)
}
</script>

<template>
  <div v-if="post" class="post-layout">
    <aside v-if="post.toc.length > 1" class="post-toc-side">
      <div class="post-toc__title">📑 {{ t('toc') }}</div>
      <button v-for="h in post.toc" :key="h.id" class="post-toc__item" :class="'lv' + h.level" @click="jump(h.id)">{{ h.text }}</button>
    </aside>
    <div class="post-card">
    <h1 class="post-title">{{ post.title }}</h1>
    <div class="post-meta">
      <AuthorAvatar :size="24" :radius="7" />
      <span>{{ t('authorName') }}</span>
      <span class="dot-sep">·</span>
      <span>{{ post.date }}</span>
      <span class="dot-sep">·</span>
      <span>{{ post.words }} {{ t('words') }}</span>
      <span class="post-taxonomy">
        <a class="tax-chip cat" :href="`#/category/${encodeURIComponent(post.category)}`">📁 {{ t('category') }} · {{ term(post.category) }}</a>
        <a v-if="post.column" class="tax-chip col" :href="`#/column/${encodeURIComponent(post.column)}`">📚 {{ t('column') }} · {{ term(post.column) }}</a>
        <a v-if="post.series" class="tax-chip ser" :href="`#/series/${encodeURIComponent(post.series)}`">🧵 {{ t('series') }} · {{ term(post.series) }}</a>
        <a v-for="tag in post.tags" :key="tag" class="tax-chip tag" :href="`#/tag/${encodeURIComponent(tag)}`"># {{ term(tag) }}</a>
      </span>
    </div>
    <img class="post-cover" :src="post.cover || randomCover(post)" alt="cover" @click="lightbox = $event.target.src" @error="$event.target.style.display = 'none'" />
    <div class="md-body" v-html="post.html" @click="onBodyClick"></div>
    <div class="post-nav">
      <a v-if="prev" class="post-nav__item" :href="`#/post/${prev.slug}`">
        <small>{{ t('prev') }}</small><span>{{ prev.title }}</span>
      </a>
      <span v-else class="post-nav__item empty"></span>
      <a v-if="next" class="post-nav__item right" :href="`#/post/${next.slug}`">
        <small>{{ t('next') }}</small><span>{{ next.title }}</span>
      </a>
    </div>
    <div v-if="lightbox" class="lightbox" @click="lightbox = ''"><img :src="lightbox" alt="" /></div>
    </div>
  </div>
  <div v-else class="empty-tip">{{ t('postNotFound') }}<a href="#/" style="color: var(--el-color-primary)">{{ t('backHome') }}</a>{{ t('look') }}</div>
</template>

<style scoped>
.post-layout { display: flex; gap: 24px; align-items: flex-start; }
.post-toc-side { width: 240px; flex-shrink: 0; position: sticky; top: 84px; background: var(--front-card-bg); border-radius: 12px; box-shadow: var(--front-shadow-sm); padding: 18px 14px; max-height: calc(100vh - 110px); overflow-y: auto; }
.post-layout .post-card { flex: 1; min-width: 0; }
@media (max-width: 900px) { .post-toc-side { display: none; } }
.post-card {
  background: var(--front-card-bg); border-radius: 12px; padding: 36px 40px;
  box-shadow: var(--front-shadow-sm);
}
.post-taxonomy { display: inline-flex; flex-wrap: wrap; gap: 6px; margin-left: 6px; }
.tax-chip { font-size: 12.5px; font-weight: 600; padding: 5px 13px; transition: all .2s; }
.tax-chip.cat { background: linear-gradient(120deg,#409eff,#6366f1); color: #fff; border-radius: 6px 14px 6px 6px; box-shadow: 0 3px 10px rgba(64,158,255,.35); }
.tax-chip.col { background: rgba(16,185,129,.1); color: #0a9d74; border: 1.5px solid rgba(16,185,129,.45); border-radius: 4px; }
.tax-chip.ser { background: rgba(245,158,11,.1); color: #d97706; border: 1.5px dashed rgba(245,158,11,.6); border-radius: 20px; }
.tax-chip.tag { background: rgba(139,92,246,.12); color: #8b5cf6; }
.tax-chip:hover { transform: translateY(-1px); filter: brightness(1.05); }
.post-toc { background: var(--front-soft-bg); border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; }
.post-toc__title { font-size: 14px; font-weight: 700; color: var(--front-text-title); margin-bottom: 10px; }
.post-toc__item { display: block; width: 100%; text-align: left; border: none; background: transparent; padding: 5px 8px; border-radius: 6px; font-size: 13.5px; color: var(--front-text-secondary); cursor: pointer; }
.post-toc__item:hover { background: var(--front-hover-bg); color: var(--el-color-primary); }
.post-toc__item.lv3 { padding-left: 28px; font-size: 13px; color: var(--front-text-muted); }
.post-title { font-size: 27px; font-weight: 700; color: var(--front-text-title); line-height: 1.4; }
.post-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 16px 0 24px; padding-bottom: 20px; border-bottom: 1px solid var(--front-border-light); font-size: 13.5px; color: var(--front-text-muted); }
.mini-avatar {
  width: 26px; height: 26px; border-radius: 50%; color: #fff; font-size: 13px;
  background: linear-gradient(135deg, #409eff, #6366f1);
  display: inline-flex; align-items: center; justify-content: center;
}
.meta-link { color: var(--el-color-primary); }
.lightbox { position: fixed; inset: 0; z-index: 400; background: rgba(0,0,0,.85); display: flex; align-items: center; justify-content: center; padding: 24px; cursor: zoom-out; animation: lb-fade .2s ease; }
.lightbox img { max-width: 94vw; max-height: 94vh; border-radius: 12px; box-shadow: 0 24px 64px rgba(0,0,0,.5); }
@keyframes lb-fade { from { opacity: 0; } to { opacity: 1; } }
.post-cover { cursor: zoom-in; width: 100%; max-height: 360px; object-fit: cover; border-radius: 12px; margin-bottom: 24px; }
.post-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 32px; }
.post-nav { display: flex; gap: 16px; margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--front-border-light); }
.post-nav__item { flex: 1; display: flex; flex-direction: column; gap: 4px; padding: 14px 16px; border-radius: 10px; background: var(--front-soft-bg); transition: all 0.2s; min-width: 0; }
.post-nav__item small { font-size: 12px; color: var(--front-text-muted); }
.post-nav__item span { font-size: 14px; font-weight: 600; color: var(--front-text-title); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.post-nav__item:hover { background: var(--front-hover-bg); }
.post-nav__item.right { text-align: right; }
.post-nav__item.empty { background: transparent; }
@media (max-width: 768px) {
  .post-layout { display: flex; gap: 24px; align-items: flex-start; }
.post-toc-side { width: 240px; flex-shrink: 0; position: sticky; top: 84px; background: var(--front-card-bg); border-radius: 12px; box-shadow: var(--front-shadow-sm); padding: 18px 14px; max-height: calc(100vh - 110px); overflow-y: auto; }
.post-layout .post-card { flex: 1; min-width: 0; }
@media (max-width: 900px) { .post-toc-side { display: none; } }
.post-card { padding: 24px 18px; }
  .post-taxonomy { display: inline-flex; flex-wrap: wrap; gap: 6px; margin-left: 6px; }
.tax-chip { font-size: 12.5px; font-weight: 600; padding: 5px 13px; transition: all .2s; }
.tax-chip.cat { background: linear-gradient(120deg,#409eff,#6366f1); color: #fff; border-radius: 6px 14px 6px 6px; box-shadow: 0 3px 10px rgba(64,158,255,.35); }
.tax-chip.col { background: rgba(16,185,129,.1); color: #0a9d74; border: 1.5px solid rgba(16,185,129,.45); border-radius: 4px; }
.tax-chip.ser { background: rgba(245,158,11,.1); color: #d97706; border: 1.5px dashed rgba(245,158,11,.6); border-radius: 20px; }
.tax-chip.tag { background: rgba(139,92,246,.12); color: #8b5cf6; }
.tax-chip:hover { transform: translateY(-1px); filter: brightness(1.05); }
.post-toc { background: var(--front-soft-bg); border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; }
.post-toc__title { font-size: 14px; font-weight: 700; color: var(--front-text-title); margin-bottom: 10px; }
.post-toc__item { display: block; width: 100%; text-align: left; border: none; background: transparent; padding: 5px 8px; border-radius: 6px; font-size: 13.5px; color: var(--front-text-secondary); cursor: pointer; }
.post-toc__item:hover { background: var(--front-hover-bg); color: var(--el-color-primary); }
.post-toc__item.lv3 { padding-left: 28px; font-size: 13px; color: var(--front-text-muted); }
.post-title { font-size: 22px; }
  .post-nav { flex-direction: column; }
}
</style>
