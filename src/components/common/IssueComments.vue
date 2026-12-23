<script setup>
import { onMounted, ref } from 'vue'
import { marked } from 'marked'
import { t, lang } from '../../i18n.js'

const props = defineProps({ issue: { type: Number, required: true } })
const state = ref('loading') // loading | ok | empty | error
const comments = ref([])
const issueUrl = `https://github.com/code-chenxi/code-chenxi.github.io/issues/${props.issue}`

// 评论是外部输入：先转义 HTML 再走 Markdown，避免注入
function renderMd(body) {
  const escaped = (body || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return marked.parse(escaped, { breaks: true })
}
function fmtTime(iso) {
  const d = new Date(iso)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
async function load() {
  try {
    const r = await fetch(
      `https://api.github.com/repos/code-chenxi/code-chenxi.github.io/issues/${props.issue}/comments?per_page=100`,
      { cache: 'no-store', headers: { Accept: 'application/vnd.github+json' } }
    )
    if (!r.ok) throw new Error(r.status)
    const data = await r.json()
    comments.value = (Array.isArray(data) ? data : []).map((c) => ({
      id: c.id,
      user: c.user?.login || 'github',
      avatar: c.user?.avatar_url || '',
      url: c.user?.html_url || issueUrl,
      time: fmtTime(c.created_at),
      html: renderMd(c.body)
    }))
    state.value = comments.value.length ? 'ok' : 'empty'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="issue-comments">
    <div v-if="state === 'loading'" class="ic-skeleton" aria-hidden="true">
      <div class="ic-sk-row"><span class="ic-sk-ava"></span><span class="ic-sk-line w40"></span></div>
      <div class="ic-sk-line w90"></div>
      <div class="ic-sk-line w70"></div>
    </div>

    <template v-else>
      <p v-if="state === 'empty'" class="ic-empty">🌱 {{ t('noCommentsYet') }}</p>
      <p v-else-if="state === 'error'" class="ic-empty">💬 {{ t('commentsOnGithub') }}</p>
      <ul v-else class="ic-list">
        <li v-for="c in comments" :key="c.id" class="ic-item">
          <a :href="c.url" target="_blank" rel="noopener" class="ic-ava">
            <img v-if="c.avatar" :src="c.avatar" :alt="c.user" loading="lazy" decoding="async" />
            <span v-else>{{ c.user.slice(0, 1).toUpperCase() }}</span>
          </a>
          <div class="ic-main">
            <div class="ic-head">
              <a :href="c.url" target="_blank" rel="noopener" class="ic-user">{{ c.user }}</a>
              <span class="ic-time">{{ c.time }}</span>
            </div>
            <div class="ic-body md-body" v-html="c.html"></div>
          </div>
        </li>
      </ul>

      <a class="ic-cta" :href="`${issueUrl}#issuecomment-new`" target="_blank" rel="noopener">
        <span class="ic-cta__icon">💬</span>
        <span class="ic-cta__text">
          <strong>{{ t('writeReply') }}</strong>
          <small>{{ t('writeReplyHint') }}</small>
        </span>
        <span class="ic-cta__arrow">↗</span>
      </a>
    </template>
  </div>
</template>

<style scoped>
.issue-comments { margin-top: 14px; }
.ic-skeleton { padding: 6px 2px 2px; }
.ic-sk-row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.ic-sk-ava, .ic-sk-line {
  display: block; border-radius: 8px;
  background: linear-gradient(90deg, rgba(124,92,246,.12) 25%, rgba(124,92,246,.24) 50%, rgba(124,92,246,.12) 75%);
  background-size: 200% 100%; animation: ic-shine 1.3s infinite;
}
.ic-sk-ava { width: 34px; height: 34px; border-radius: 50%; flex-shrink: 0; }
.ic-sk-line { height: 14px; margin-bottom: 10px; }
.ic-sk-line.w40 { width: 40%; margin: 0; } .ic-sk-line.w90 { width: 90%; } .ic-sk-line.w70 { width: 70%; }
@keyframes ic-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
.ic-empty { font-size: 14px; color: var(--front-text-muted); padding: 4px 2px 14px; }
.ic-list { list-style: none; display: flex; flex-direction: column; gap: 16px; margin-bottom: 16px; }
.ic-item { display: flex; gap: 12px; }
.ic-ava {
  width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: var(--brand-grad); color: #fff; font-weight: 800; font-size: 15px;
  border: 2px solid rgba(138,92,246,.35);
}
.ic-ava img { width: 100%; height: 100%; object-fit: cover; display: block; }
.ic-main {
  flex: 1; min-width: 0; padding: 12px 16px; border-radius: 16px;
  background: var(--front-soft-bg); border: 1px solid var(--front-border-light);
}
.ic-head { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; margin-bottom: 4px; }
.ic-user { font-weight: 800; font-size: 14px; color: var(--front-text-title); }
.ic-user:hover { color: var(--brand-primary); }
.ic-time { font-size: var(--fs-mini); color: var(--front-text-faint); }
.ic-body { font-size: 14.5px; line-height: 1.75; }
.ic-body :deep(p) { margin: 0.35em 0; }
.ic-body :deep(img) { max-width: 100%; border-radius: 10px; }
.ic-cta {
  display: flex; align-items: center; gap: 14px; padding: 16px 20px;
  border-radius: 18px; color: #fff; text-decoration: none;
  background: var(--brand-grad);
  box-shadow: 0 14px 32px rgba(124,92,246,.35);
  transition: transform .2s ease, box-shadow .2s ease;
}
.ic-cta:hover { transform: translateY(-2px); box-shadow: 0 20px 40px rgba(124,92,246,.42); }
.ic-cta__icon {
  width: 42px; height: 42px; border-radius: 13px; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center; font-size: 19px;
  background: rgba(255,255,255,.22); border: 1px solid rgba(255,255,255,.4);
}
.ic-cta__text { flex: 1; display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.ic-cta__text strong { font-size: 15.5px; }
.ic-cta__text small { font-size: var(--fs-small); color: rgba(255,255,255,.85); }
.ic-cta__arrow { font-size: 18px; font-weight: 800; transition: transform .2s; }
.ic-cta:hover .ic-cta__arrow { transform: translate(3px, -3px); }
@media (max-width: 560px) {
  .ic-cta { padding: 14px 16px; }
  .ic-main { padding: 10px 14px; }
}
</style>
