<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { posts, columns, seriesList, site } from '../posts.js'
import { moments as localMoments, resources, linkGroups, friendLinks, messages } from '../extra-data.js'
import { t, term, lang } from '../i18n.js'
import Icon from '../components/common/Icon.vue'
import AuthorAvatar from '../components/common/AuthorAvatar.vue'

// 原 chenxi-blog 前台中能静态化的页面：专栏/系列/说说/热门/资源/留言/链接/友链/搜索
const props = defineProps({ kind: { type: String, required: true }, name: { type: String, default: '' }, theme: { type: String, default: 'light' } })

const META = {
  column: ['book', 'column', 'columnDesc'], series: ['layers', 'series', 'seriesDesc'],
  moment: ['moment', 'moment', 'momentDesc'], hot: ['flame', 'hot', 'hotDesc'],
  resource: ['wrench', 'resource', 'resourceDesc'], message: ['message', 'message', 'messageDesc'],
  link: ['link', 'link', 'linkDesc'], friend: ['users', 'friend', 'friendDesc']
}
const meta = computed(() => META[props.kind] || META.column)
const isDetail = computed(() => (props.kind === 'column' || props.kind === 'series') && props.name)
const groups = computed(() => (props.kind === 'column' ? columns : seriesList))
const detail = computed(() => groups.value.find((g) => g.name === props.name))
const hot = computed(() => [...posts].sort((a, b) => (b.top - a.top) || b.date.localeCompare(a.date)))

const hostOf = (u) => { try { return new URL(u).host } catch { return '' } }
const initial = (name) => name.trim().charAt(0).toUpperCase()
const lightbox = ref('')
// 留言：utterances 把 GitHub Issue 评论框嵌进站内，留言存为仓库 Issue 评论
const guestbookEl = ref(null)
const guestbookReady = ref(false)
const guestbookStarted = ref(false)
function mountGuestbook() {
  if (props.kind !== 'message' || !guestbookEl.value) return
  guestbookEl.value.innerHTML = ''
  const script = document.createElement('script')
  script.src = 'https://utteranc.es/client.js'
  script.setAttribute('repo', 'code-chenxi/code-chenxi.github.io')
  script.setAttribute('issue-term', 'guestbook')
  script.setAttribute('label', 'guestbook')
  script.setAttribute('theme', props.theme === 'dark' ? 'github-dark' : 'github-light')
  script.setAttribute('crossorigin', 'anonymous')
  script.async = true
  guestbookEl.value.appendChild(script)
  const timer = setInterval(() => {
    const frame = guestbookEl.value?.querySelector('iframe')
    if (frame) { guestbookReady.value = true; clearInterval(timer) }
  }, 300)
  setTimeout(() => clearInterval(timer), 20000)
}
// 热门：微博热搜走酷酷API wbrs，拉不到或为空时如实提示
const hotSearch = ref([])
const hotSearchState = ref('loading')
async function loadHotSearch() {
  if (props.kind !== 'hot') return
  try {
    const r = await fetch('/hot.json')
    const data = await r.json()
    const list = (data.list || []).map((i) => i.word).filter(Boolean)
    if (list.length) { hotSearch.value = list; hotSearchState.value = 'ok'; return }
    throw new Error('empty')
  } catch {
    try {
      const r = await fetch('https://api.zxki.cn/api/wbrs')
      const data = await r.json()
      const list = Object.values(data || {}).filter(Boolean)
      hotSearch.value = list
      hotSearchState.value = list.length ? 'ok' : 'empty'
    } catch { hotSearchState.value = 'empty' }
  }
}
// 说说托管在 GitHub Issues（label=moment），评论即回复；拉不到时用本地数据兜底
const moments = ref(localMoments)
const openReply = ref(null)
const replyTimedOut = ref({})
async function loadMoments() {
  if (props.kind !== 'moment') return
  try {
    const r = await fetch('https://api.github.com/repos/code-chenxi/code-chenxi.github.io/issues?labels=moment&state=open&per_page=50', { cache: 'no-store' })
    const data = await r.json()
    if (!Array.isArray(data) || !data.length) return
    moments.value = data.map((issue) => {
      const meta = {}
      const m = (issue.body || '').match(/<!-- moment-meta([\s\S]*?)-->/)
      if (m) for (const line of m[1].trim().split('\n')) {
        const i = line.indexOf(':')
        if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim()
      }
      return {
        issue: issue.number, comments: issue.comments,
        content: (issue.body || '').replace(/<!-- moment-meta[\s\S]*?-->/, '').trim(),
        datetime: meta.datetime, date: meta.date || issue.created_at.slice(0, 10),
        location: meta.location, images: meta.images ? meta.images.split(',').map((x) => x.trim()) : []
      }
    }).sort((a, b) => (b.datetime || b.date).localeCompare(a.datetime || a.date))
  } catch (e) { /* 本地兜底 */ }
}
function toggleReply(m, el) {
  openReply.value = openReply.value === m.issue ? null : m.issue
  if (openReply.value !== m.issue) return
  setTimeout(() => {
    const box = document.getElementById('moment-reply-' + m.issue)
    if (!box || box.dataset.mounted) return
    box.dataset.mounted = '1'
    const script = document.createElement('script')
    script.src = 'https://utteranc.es/client.js'
    script.setAttribute('repo', 'code-chenxi/code-chenxi.github.io')
    script.setAttribute('issue-number', String(m.issue))
    script.setAttribute('theme', props.theme === 'dark' ? 'github-dark' : 'github-light')
    script.setAttribute('crossorigin', 'anonymous')
    script.async = true
    box.appendChild(script)
    setTimeout(() => {
      const frame = box.querySelector('iframe')
      if (!frame || frame.offsetHeight < 40) replyTimedOut.value = { ...replyTimedOut.value, [m.issue]: true }
    }, 8000)
  }, 50)
}
function startGuestbook() { guestbookStarted.value = true; mountGuestbook() }
onMounted(() => { loadMoments(); loadHotSearch() })
watch(() => props.theme, () => { if (guestbookStarted.value) mountGuestbook() })
</script>

<template>
  <div>
    <div class="page-hero">
      <h1 class="page-hero__title"><Icon :name="meta[0]" :size="26" /> {{ isDetail ? term(name) : t(meta[1]) }}</h1>
      <p class="page-hero__desc">{{ t(meta[2]) }}</p>
    </div>

    <!-- 专栏 / 系列：列表 -->
    <div v-if="(kind === 'column' || kind === 'series') && !isDetail" class="project-grid">
      <a v-for="(g, i) in groups" :key="g.name" class="project-card" :class="'tone-' + (i % 4)" :href="`#/${kind}/${encodeURIComponent(g.name)}`">
        <div class="project-card__head">
          <span class="project-card__icon">{{ kind === 'column' ? '📚' : '🧵' }}</span>
          <span class="project-card__name">{{ term(g.name) }}</span>
          <span class="project-card__arrow">→</span>
        </div>
        <p class="project-card__desc">{{ g.posts[0]?.title }}</p>
        <div class="project-card__foot">
          <span class="project-card__tag">{{ t('countTotal', g.count) }}</span>
          <span class="project-card__host">{{ t('latestUpdate') }} {{ g.latest }}</span>
        </div>
      </a>
    </div>

    <!-- 专栏 / 系列：详情 -->
    <div v-else-if="isDetail" class="list-card detail-card">
      <div class="detail-head">
        <a class="back-btn" :href="`#/${kind}`">← {{ t('backToList') }}</a>
        <span v-if="detail" class="detail-meta">{{ t('countTotal', detail.count) }} · {{ t('latestUpdate') }} {{ detail.latest }}</span>
      </div>
      <template v-if="detail">
        <a v-for="(p, i) in detail.posts" :key="p.slug" class="row-item" :href="`#/post/${p.slug}`">
          <span class="row-item__no">{{ kind === 'series' ? t('chapter', i + 1) : p.date }}</span>
          <span class="row-item__title">{{ p.title }}</span>
          <span class="row-item__date">{{ p.date }}</span>
        </a>
      </template>
      <div v-else class="empty-tip">{{ t('pageNotFound') }}</div>
    </div>

    <!-- 说说 -->
    <div v-else-if="kind === 'moment'" class="moment-list">
      <div v-for="m in moments" :key="m.date + m.content" class="moment-card">
        <div class="moment-card__head">
          <AuthorAvatar :size="34" :radius="10" />
          <span class="moment-card__author">{{ t('authorName') }}</span>
          <span class="moment-card__date">{{ m.datetime || m.date }}<span v-if="m.location"> · 📍{{ lang === 'en' ? (m.locationEn || m.location) : m.location }}</span></span>
        </div>
        <p class="moment-card__body">{{ lang === 'en' && m.contentEn ? m.contentEn : m.content }}</p>
        <div v-if="m.images?.length" class="moment-images" :class="'n' + Math.min(m.images.length, 3)">
          <img v-for="img in m.images" :key="img" :src="img" alt="" loading="lazy" @click="lightbox = img" />
        </div>
        <div v-if="m.issue" class="moment-actions">
          <button class="reply-btn" @click="toggleReply(m)">💬 {{ t('reply') }}<span v-if="m.comments"> ({{ m.comments }})</span></button>
          <a class="reply-link" :href="`https://github.com/code-chenxi/code-chenxi.github.io/issues/${m.issue}`" target="_blank" rel="noopener">#{{ m.issue }} ↗</a>
        </div>
        <div v-if="m.issue && openReply === m.issue" :id="'moment-reply-' + m.issue" class="moment-reply">
          <p v-if="!replyTimedOut[m.issue]" class="reply-loading">{{ t('loading') }}… {{ t('replyFallback') }}
            <a :href="`https://github.com/code-chenxi/code-chenxi.github.io/issues/${m.issue}`" target="_blank" rel="noopener">GitHub ↗</a></p>
          <a v-else class="reply-timeout" :href="`https://github.com/code-chenxi/code-chenxi.github.io/issues/${m.issue}`" target="_blank" rel="noopener">💬 {{ t('replyTimeout') }} ↗</a>
        </div>
      </div>
      <div v-if="lightbox" class="lightbox" @click="lightbox = ''"><img :src="lightbox" alt="" /></div>
    </div>

    <!-- 热门 -->
    <template v-else-if="kind === 'hot'">
    <div class="list-card" style="margin-bottom:18px">
      <div class="hot-search__head">🔥 {{ t('weiboHot') }}</div>
      <p v-if="hotSearchState === 'loading'" class="empty-tip">{{ t('loading') }}</p>
      <p v-else-if="hotSearchState === 'empty'" class="empty-tip">{{ t('hotSearchEmpty') }}</p>
      <a v-for="(w, i) in hotSearch" :key="i" class="row-item" :href="`https://s.weibo.com/weibo?q=${encodeURIComponent(w)}`" target="_blank" rel="noopener">
        <span class="rank" :class="'rank--' + (i + 1)">{{ i + 1 }}</span>
        <span class="row-item__title">{{ w }}</span><span class="link-arrow">↗</span>
      </a>
    </div>
    </template>

    <!-- 资源 -->
    <div v-else-if="kind === 'resource'" class="project-grid">
      <a v-for="(r, i) in resources" :key="r.name" class="project-card" :class="'tone-' + (i % 4)" :href="r.url" target="_blank" rel="noopener">
        <div class="project-card__head">
          <span class="project-card__icon">{{ initial(r.name) }}</span>
          <span class="project-card__name">{{ r.name }}</span>
          <span class="project-card__arrow">↗</span>
        </div>
        <p class="project-card__desc">{{ lang === 'en' && r.descEn ? r.descEn : r.desc }}</p>
        <div class="project-card__foot"><span class="project-card__tag">{{ term(r.tag) }}</span><span class="project-card__host">github.com</span></div>
      </a>
    </div>

    <!-- 留言：站内嵌入 GitHub Issue 评论框 -->
    <div v-else-if="kind === 'message'" class="list-card pad">
      <p class="guestbook-tip">💬 {{ t('guestbookTip') }}</p>
      <button v-if="!guestbookStarted" class="guestbook-load" @click="startGuestbook">💬 {{ t('guestbookLoad') }}</button>
      <div v-else-if="!guestbookReady" class="guestbook-skeleton"><div class="sk-line w40"></div><div class="sk-box"></div><div class="sk-line w25"></div></div>
      <div ref="guestbookEl" class="guestbook" :class="{ ready: guestbookReady }"></div>
      <p class="guestbook-fallback">{{ t('guestbookFallback') }} <a href="https://github.com/code-chenxi/code-chenxi.github.io/issues/28" target="_blank" rel="noopener">GitHub Issue #28 ↗</a></p>
    </div>

    <!-- 链接（网址导航） -->
    <template v-else-if="kind === 'link'">
      <div v-for="g in linkGroups" :key="g.group" class="link-group">
        <h2 class="link-group__title">{{ term(g.group) }}</h2>
        <div class="card-grid">
          <a v-for="l in g.links" :key="l.name" class="link-card" :href="l.url" target="_blank" rel="noopener">
            <span class="link-card__icon"><img :src="`/favicons/${hostOf(l.url)}.png`" alt="" loading="lazy" @error="$event.target.src = `https://api.zxki.cn/api/ico?url=${encodeURIComponent(l.url)}`" /></span>
            <span class="link-card__body">
              <span class="link-card__name">{{ term(l.name) }}</span>
              <span class="link-card__desc">{{ lang === 'en' && l.descEn ? l.descEn : l.desc }}</span>
              <span class="link-card__host">{{ hostOf(l.url) }}</span>
            </span>
            <span class="link-card__arrow">↗</span>
          </a>
        </div>
      </div>
    </template>

    <!-- 友链 -->
    <div v-else-if="kind === 'friend'">
      <div v-if="friendLinks.length" class="card-grid">
        <a v-for="f in friendLinks" :key="f.name" class="group-card" :href="f.url" target="_blank" rel="noopener">
          <div class="group-card__cover">{{ initial(f.name) }}</div>
          <div class="group-card__name">{{ f.name }}</div>
          <div class="group-card__first">{{ f.desc }}</div>
        </a>
      </div>
      <div v-else class="list-card pad">
        <div class="empty-tip">{{ t('noFriends') }}</div>
        <p class="site-info"><b>{{ t('siteInfo') }}</b>：{{ t('siteName') }} · https://code-chenxi.github.io/ · {{ t('authorName') }}</p>
        <a class="cta-btn" href="https://github.com/code-chenxi/code-chenxi.github.io/issues/new?title=%E7%94%B3%E8%AF%B7%E5%8F%8B%E9%93%BE%EF%BC%9A" target="_blank" rel="noopener">{{ t('applyFriend') }} →</a>
      </div>
    </div>

  </div>
</template>

<style scoped>
.moment-images { display: grid; gap: 8px; margin-top: 12px; max-width: 520px; }
.moment-images.n1 { grid-template-columns: minmax(0, 200px); }
.moment-images.n2 { grid-template-columns: repeat(2, 1fr); }
.moment-images.n3 { grid-template-columns: repeat(3, 1fr); }
.moment-images img { width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 10px; cursor: zoom-in; background: var(--front-soft-bg); }
.moment-images.n1 img { aspect-ratio: 1; max-height: 200px; object-fit: cover; }
.lightbox { position: fixed; inset: 0; z-index: 400; background: rgba(0,0,0,.82); display: flex; align-items: center; justify-content: center; padding: 24px; cursor: zoom-out; }
.lightbox img { max-width: 92vw; max-height: 92vh; border-radius: 12px; }
.guestbook { min-height: 240px; }
.guestbook-tip { font-size: 14px; color: var(--front-text-secondary); margin-bottom: 14px; }
.guestbook-fallback { font-size: 12.5px; color: var(--front-text-muted); margin-top: 14px; }
.guestbook-fallback a { color: var(--el-color-primary); }
.detail-head { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px 6px; flex-wrap: wrap; gap: 10px; }
.back-btn { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; font-weight: 600; color: var(--el-color-primary); background: rgba(91,108,255,.1); padding: 7px 16px; border-radius: 20px; transition: all .2s; }
.back-btn:hover { background: var(--el-color-primary); color: #fff; transform: translateX(-2px); }
.detail-meta { font-size: 12.5px; color: var(--front-text-muted); }
.card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px; }
.group-card { background: var(--front-card-bg); border-radius: 12px; padding: 20px; box-shadow: var(--front-shadow-sm); transition: transform .2s, box-shadow .2s; display: block; }
.group-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px var(--front-shadow-color); }
.group-card.small { padding: 16px 18px; }
.group-card__cover { width: 52px; height: 52px; border-radius: 14px; background: linear-gradient(135deg, #5b6cff, #8b5cf6); color: #fff; font-size: 24px; font-weight: 700; display: flex; align-items: center; justify-content: center; margin-bottom: 14px; }
.link-icon { width: 20px; height: 20px; border-radius: 5px; vertical-align: -4px; margin-right: 8px; background: var(--front-soft-bg); }
.link-arrow { float: right; color: var(--front-text-faint); font-size: 13px; }
.group-card__name { font-size: 16px; font-weight: 700; color: var(--front-text-title); margin-bottom: 6px; }
.group-card__meta { font-size: 12px; color: var(--front-text-muted); margin-bottom: 8px; }
.group-card__first { font-size: 13px; color: var(--front-text-secondary); line-height: 1.6; }
.list-card { background: var(--front-card-bg); border-radius: 12px; padding: 8px 20px; box-shadow: var(--front-shadow-sm); }
.list-card.pad { padding: 20px; }
.back-link { display: inline-block; padding: 12px 0 4px; font-size: 13px; color: var(--el-color-primary); }
.row-item { display: flex; align-items: center; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--front-border-light); transition: transform .2s; }
.row-item:last-child { border-bottom: none; }
.row-item:hover { transform: translateX(4px); }
.row-item:hover .row-item__title { color: var(--el-color-primary); }
.row-item__no { font-size: 12px; color: var(--el-color-primary); background: var(--front-hover-bg); padding: 3px 10px; border-radius: 10px; white-space: nowrap; }
.row-item__title { flex: 1; min-width: 0; font-size: 15px; color: var(--front-text-body); transition: color .2s; }
.row-item__date { font-size: 12px; color: var(--front-text-faint); white-space: nowrap; }
.rank { width: 28px; height: 28px; border-radius: 8px; background: var(--front-soft-bg); color: var(--front-text-muted); font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.rank--1 { background: linear-gradient(135deg, #f59e0b, #ef4444); color: #fff; }
.rank--2 { background: linear-gradient(135deg, #94a3b8, #64748b); color: #fff; }
.rank--3 { background: linear-gradient(135deg, #d97706, #b45309); color: #fff; }
.top-badge { font-style: normal; font-size: 11px; color: #fff; background: #f56c6c; border-radius: 4px; padding: 1px 6px; margin-left: 8px; vertical-align: 2px; }
.moment-foot { display: flex; align-items: center; gap: 14px; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--front-border-light); }
.moment-actions { display: flex; align-items: center; gap: 12px; margin-top: 14px; }
.reply-btn { border: none; background: rgba(91,108,255,.1); color: var(--el-color-primary); font-size: 13px; font-weight: 600; padding: 6px 16px; border-radius: 16px; cursor: pointer; transition: all .18s; }
.reply-btn:hover { background: var(--el-color-primary); color: #fff; }
.reply-link { font-size: 12px; color: var(--front-text-muted); }
.moment-reply { margin-top: 10px; min-height: 120px; }
.reply-timeout { display: inline-flex; margin-bottom: 10px; padding: 10px 18px; border-radius: 999px; font-weight: 800; font-size: 14px;
  color: #fff; background: var(--brand-grad); box-shadow: 0 10px 24px rgba(124,92,246,.35); }
.reply-loading { font-size: 13px; color: var(--front-text-faint); margin: 0 0 8px; }
.moment-reply .utterances { max-width: 100%; }
.moment-list { position: relative; display: flex; flex-direction: column; gap: 18px; padding-left: 34px; }
.moment-list::before { content: ''; position: absolute; left: 11px; top: 8px; bottom: 8px; width: 3px; border-radius: 999px;
  background: linear-gradient(180deg, #5b6cff, #a855f7, rgba(168,85,247,.15)); }
.moment-card { position: relative; background: var(--front-card-bg); border: 1px solid var(--front-border-light);
  border-radius: 18px; padding: 20px 22px; box-shadow: var(--front-shadow-sm); transition: all .2s ease; }
.moment-card::before { content: ''; position: absolute; left: -31px; top: 26px; width: 13px; height: 13px; border-radius: 50%;
  background: linear-gradient(135deg, #5b6cff, #a855f7); border: 3px solid var(--front-card-bg); box-shadow: 0 0 0 2px rgba(124,92,246,.35); }
.moment-card:hover { transform: translateY(-2px); box-shadow: 0 16px 34px rgba(15,23,42,.13); }
.moment-card.flat { box-shadow: none; border: 1px solid var(--front-border-light); margin-top: 14px; }
.moment-card__head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.moment-card__avatar { width: 34px; height: 34px; border-radius: 50%; background: linear-gradient(135deg, #5b6cff, #8a5cf6); color: #fff; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.moment-card__author { font-weight: 600; color: var(--front-text-title); font-size: 14px; }
.moment-card__date { font-size: 12px; color: var(--front-text-faint); margin-left: auto; }
.moment-card__body { margin: 0; font-size: 14px; line-height: 1.8; color: var(--front-text-body); }
.cta-btn { display: inline-block; background: var(--el-color-primary); color: #fff; font-size: 14px; font-weight: 600; padding: 10px 20px; border-radius: 8px; transition: filter .2s; }
.cta-btn:hover { filter: brightness(1.08); }
.site-info { font-size: 13px; color: var(--front-text-secondary); margin: 0 0 16px; }
.link-group { margin-bottom: 24px; }
.link-group__title { font-size: 16px; color: var(--front-text-title); margin: 0 0 12px; padding-left: 10px; border-left: 3px solid var(--el-color-primary); }
.search-box { background: var(--front-card-bg); border-radius: 12px; padding: 16px; box-shadow: var(--front-shadow-sm); margin-bottom: 16px; }
.search-box input { width: 100%; box-sizing: border-box; border: 1px solid var(--front-border); border-radius: 8px; padding: 12px 16px; font-size: 15px; background: var(--front-soft-bg); color: var(--front-text-body); outline: none; }
.search-box input:focus { border-color: var(--el-color-primary); }
@media (max-width: 768px) {
  .card-grid { grid-template-columns: 1fr; }
  .list-card { padding: 4px 14px; }
  .row-item { gap: 10px; }
  .row-item__date { display: none; }
}
</style>
