<script setup>
import { t, term } from '../i18n.js'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import GiscusComments from '../components/common/GiscusComments.vue'
import { posts, randomCover } from '../posts.js'
import AuthorAvatar from '../components/common/AuthorAvatar.vue'

const props = defineProps({ slug: { type: String, required: true } })
const idx = computed(() => posts.findIndex((p) => p.slug === props.slug))
const post = computed(() => posts[idx.value])
const prev = computed(() => posts[idx.value + 1])
const next = computed(() => posts[idx.value - 1])
function jump(id) {
  expandTocTo(id)
  const el = document.getElementById(id)
  if (!el) return
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' })
}
const lightbox = ref('')
const showTop = ref(false)
const menu = ref(null)
const activeId = ref('')
function onScroll() {
  showTop.value = window.scrollY > 500
  let current = ''
  for (const h of post.value?.toc || []) {
    const el = document.getElementById(h.id)
    if (el && el.getBoundingClientRect().top <= 120) current = h.id
  }
  activeId.value = current
}
function backTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); menu.value = null }
function onContext(e) {
  e.preventDefault()
  menu.value = { x: Math.min(e.clientX, innerWidth - 210), y: Math.min(e.clientY, innerHeight - 230) }
}
function closeMenu() { menu.value = null }
const toast = ref('')
let toastTimer
function showToast(msg) {
  toast.value = msg
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { toast.value = '' }, 2200)
}
async function copyLink() {
  try { await navigator.clipboard.writeText(location.href); showToast(t('copied')) } catch (err) { showToast(t('copyFail')) }
  menu.value = null
}
onMounted(() => { addEventListener('scroll', onScroll); addEventListener('click', closeMenu) })
onUnmounted(() => { removeEventListener('scroll', onScroll); removeEventListener('click', closeMenu) })
const tocOpen = ref(true)
// Multi-level TOC: every parent entry folds its subtree. Branches
// start collapsed; scrolling expands the path to the active heading.
const collapsed = ref(new Set())
const tocMeta = computed(() => {
  const parent = new Map()
  const hasChildren = new Set()
  const sectionNo = new Map()
  const stack = []
  let no = 0
  for (const h of post.value?.toc || []) {
    while (stack.length && stack[stack.length - 1].level >= h.level) stack.pop()
    const p = stack[stack.length - 1]
    parent.set(h.id, p ? p.id : null)
    if (p) hasChildren.add(p.id)
    if (h.level === 2) sectionNo.set(h.id, ++no)
    stack.push(h)
  }
  return { parent, hasChildren, sectionNo }
})
function tocAncestors(id) {
  const out = []
  let p = tocMeta.value.parent.get(id)
  while (p) { out.push(p); p = tocMeta.value.parent.get(p) }
  return out
}
function expandTocTo(id) {
  if (!id) return
  const next = new Set(collapsed.value)
  for (const a of tocAncestors(id)) next.delete(a)
  if (tocMeta.value.hasChildren.has(id)) next.delete(id)
  collapsed.value = next
}
function resetToc() {
  collapsed.value = new Set(tocMeta.value.hasChildren)
  expandTocTo(activeId.value)
}
watch(() => props.slug, () => { activeId.value = ''; resetToc() })
watch(activeId, (id) => expandTocTo(id))
onMounted(resetToc)
const visibleToc = computed(() =>
  (post.value?.toc || []).filter(
    (h) => !tocAncestors(h.id).some((a) => collapsed.value.has(a)),
  ),
)
function toggleSection(id) {
  const next = new Set(collapsed.value)
  next.has(id) ? next.delete(id) : next.add(id)
  collapsed.value = next
}

// Interactive bash/powershell terminals: typing, progress, fast/restart.
function initTerminals() {
  document.querySelectorAll('[data-term]:not([data-term-init])').forEach((term) => {
    term.dataset.termInit = '1'
    const lines = [...term.querySelectorAll('.term-line')]
    const btn = term.querySelector('.term-fast')
    let timers = [], raf = 0, done = false
    const clearAll = () => { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf) }
    const finish = () => {
      clearAll(); done = true
      lines.forEach((ln) => {
        ln.style.visibility = 'visible'; ln.classList.remove('term-caret')
        if (ln.dataset.kind === 'cmd') ln.textContent = ln.dataset.text
        if (ln.dataset.kind === 'progress') {
          ln.querySelector('.term-bar').style.width = '100%'
          ln.querySelector('.term-pct').textContent = '100%'
        }
      })
      if (btn) {
        btn.classList.add('done')
        btn.innerHTML = 'restart <span aria-hidden="true">↻</span>'
        btn.setAttribute('aria-label', 'restart')
      }
    }
    const play = () => {
      clearAll(); done = false
      if (btn) {
        btn.classList.remove('done')
        btn.innerHTML = 'fast <span aria-hidden="true">→</span>'
        btn.setAttribute('aria-label', 'fast')
      }
      lines.forEach((ln) => {
        ln.style.visibility = 'hidden'; ln.classList.remove('term-caret')
        if (ln.dataset.kind === 'cmd') ln.textContent = ''
        if (ln.dataset.kind === 'progress') {
          ln.querySelector('.term-bar').style.width = '0'
          ln.querySelector('.term-pct').textContent = '0%'
        }
      })
      let delay = 150
      lines.forEach((ln) => {
        if (ln.dataset.kind === 'cmd') {
          const text = ln.dataset.text
          timers.push(setTimeout(() => {
            ln.style.visibility = 'visible'; ln.classList.add('term-caret')
            let i = 0
            const type = () => {
              if (done) return
              ln.textContent = text.slice(0, ++i)
              if (i < text.length) timers.push(setTimeout(type, 24))
              else ln.classList.remove('term-caret')
            }
            type()
          }, delay))
          delay += text.length * 24 + 260
        } else if (ln.dataset.kind === 'progress') {
          timers.push(setTimeout(() => {
            if (done) return
            ln.style.visibility = 'visible'
            const bar = ln.querySelector('.term-bar'), pct = ln.querySelector('.term-pct')
            const start = performance.now()
            const step = (now) => {
              if (done) return
              const p = Math.min(1, (now - start) / 1100)
              bar.style.width = (p * 100) + '%'
              pct.textContent = Math.round(p * 100) + '%'
              if (p < 1) raf = requestAnimationFrame(step)
            }
            raf = requestAnimationFrame(step)
          }, delay))
          delay += 1350
        } else {
          timers.push(setTimeout(() => { if (!done) ln.style.visibility = 'visible' }, delay))
          delay += 220
        }
      })
      timers.push(setTimeout(finish, delay + 100))
    }
    term.querySelectorAll('.term-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        if (tab.classList.contains('active')) return
        term.querySelectorAll('.term-tab').forEach((x) => {
          x.classList.toggle('active', x === tab)
          x.setAttribute('aria-selected', x === tab ? 'true' : 'false')
        })
        const shell = tab.dataset.shell
        lines.forEach((ln) => {
          if (ln.dataset.kind === 'cmd') ln.dataset.text = ln.dataset[shell === 'bash' ? 'textBash' : 'textPs']
        })
        const copy = term.querySelector('.code-copy')
        if (copy) copy.dataset.code = copy.dataset[shell === 'bash' ? 'codeBash' : 'codePs']
        play()
      })
    })
    if (btn) btn.addEventListener('click', () => (done ? play() : finish()))
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { finish(); return }
    lines.forEach((ln) => { ln.style.visibility = 'hidden' })
    new IntersectionObserver((es, obs) => {
      if (es[0].isIntersecting) { obs.disconnect(); play() }
    }, { threshold: .35 }).observe(term)
  })
}
onMounted(() => nextTick(initTerminals))
watch(() => props.slug, () => nextTick(initTerminals))

async function onBodyClick(e) {
  if (e.target.tagName === 'IMG' && !e.target.classList.contains('inline-icon')) { lightbox.value = e.target.src; return }
  const contentTab = e.target.closest('.content-tab')
  if (contentTab) {
    const group = contentTab.closest('[data-content-tabs]')
    if (group && !contentTab.classList.contains('active')) {
      const idx = contentTab.dataset.tabIndex
      group.querySelectorAll(':scope > .content-tab-bar > .content-tab').forEach((x) => {
        const on = x === contentTab
        x.classList.toggle('active', on)
        x.setAttribute('aria-selected', on ? 'true' : 'false')
      })
      group.querySelectorAll(':scope > .content-tab-panel').forEach((panel, n) => {
        const on = String(n) === idx
        panel.classList.toggle('active', on)
        panel.hidden = !on
      })
    }
    return
  }
  const btn = e.target.closest('.code-copy')
  if (!btn) return
  try { await navigator.clipboard.writeText(decodeURIComponent(btn.dataset.code)); showToast(t('copied')) } catch (err) { showToast(t('copyFail')) }
  btn.textContent = '已复制 ✓'
  setTimeout(() => (btn.textContent = '复制'), 1600)
}
</script>

<template>
  <div v-if="post" class="post-layout" @contextmenu="onContext">
    <aside v-if="post.toc.length > 1" class="post-toc-side">
      <div class="post-toc__title"><span>📑 {{ t('toc') }}</span></div>
      <div class="toc-body">
        <div v-for="h in visibleToc" :key="h.id" class="toc-row" :style="{ marginLeft: (h.level - 2) * 14 + 'px' }">
          <button v-if="tocMeta.hasChildren.has(h.id)" class="toc-fold" :class="{ open: !collapsed.has(h.id) }" :aria-expanded="!collapsed.has(h.id)" @click="toggleSection(h.id)">▾</button>
          <span v-else class="toc-fold-spacer"></span>
          <button class="toc-item" :class="['lv' + h.level, { active: activeId === h.id }]" @click="jump(h.id)"><span v-if="h.level === 2" class="toc-no">{{ tocMeta.sectionNo.get(h.id) }}</span>{{ h.text }}</button>
        </div>
      </div>
    </aside>
    <div class="post-card">
    <h1 class="post-title">{{ post.title }}</h1>
    <div class="post-meta">
      <AuthorAvatar :size="24" :radius="7" />
      <span>{{ t('authorName') }}</span>
      <span class="dot-sep">·</span>
      <span>{{ t('createdOn') }} {{ post.date }}</span>
      <span class="dot-sep">·</span>
      <span>{{ post.words }} {{ t('words') }}</span>
    </div>
    <div class="post-taxonomy">
      <span class="tax-row"><a class="tax-chip cat" :href="`#/category/${encodeURIComponent(post.category)}`">📁 {{ t('category') }} · {{ term(post.category) }}</a></span>
      <span v-if="post.column" class="tax-row"><a class="tax-chip col" :href="`#/column/${encodeURIComponent(post.column)}`">📚 {{ t('column') }} · {{ term(post.column) }}</a></span>
      <span v-if="post.series" class="tax-row"><a class="tax-chip ser" :href="`#/series/${encodeURIComponent(post.series)}`">🧵 {{ t('series') }} · {{ term(post.series) }}</a></span>
      <span v-if="post.tags.length" class="tax-row"><a v-for="tag in post.tags" :key="tag" class="tax-chip tag" :href="`#/tag/${encodeURIComponent(tag)}`"># {{ term(tag) }}</a></span>
    </div>
    <img loading="lazy" decoding="async" class="post-cover" :src="post.cover || randomCover(post)" alt="cover" @click="lightbox = $event.target.src" @error="$event.target.style.display = 'none'" />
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
    <div class="post-comments">
      <!-- 评论 term 沿用旧 detail slug（2026-12-25 扁平化改名），保住已有 Discussion 线程 -->
      <GiscusComments :key="post.slug" :term="`post-${post.slug.replace(/^(stage\d)-/, '$1-detail-')}`" category="Posts" category-id="DIC_kwDOWeS78c4DOOgn" />
    </div>
    <div v-if="toast" class="copy-toast">✅ {{ toast }}</div>
    <div v-if="lightbox" class="lightbox" @click="lightbox = ''"><img loading="lazy" decoding="async" :src="lightbox" alt="" /></div>
    <button v-show="showTop" class="back-top" @click="backTop" :title="t('backTop')">↑</button>
    <div v-if="menu" class="ctx-menu" :style="{ left: menu.x + 'px', top: menu.y + 'px' }" @click.stop>
      <button @click="copyLink">🔗 {{ t('copyLink') }}</button>
      <button @click="backTop">⬆️ {{ t('backTop') }}</button>
      <a href="#/">🏠 {{ t('home') }}</a>
    </div>
    </div>
  </div>
  <div v-else class="empty-tip">{{ t('postNotFound') }}<a href="#/" style="color: var(--brand-primary)">{{ t('backHome') }}</a>{{ t('look') }}</div>
</template>

<style scoped>
.back-top { position: fixed; right: 28px; bottom: 32px; z-index: 300; width: 46px; height: 46px; border-radius: 50%; border: none; cursor: pointer; background: linear-gradient(135deg,#5b6cff,#8a5cf6); color: #fff; font-size: 20px; font-weight: 700; box-shadow: 0 10px 26px rgba(91,108,255,.45); transition: all .2s; }
.back-top:hover { transform: translateY(-3px); }
.ctx-menu { position: fixed; z-index: 500; width: 190px; background: var(--front-card-bg); border: 1px solid var(--front-border-light); border-radius: 12px; box-shadow: 0 18px 44px rgba(15,23,42,.22); padding: 6px; animation: ctx-in .15s ease; }
@keyframes ctx-in { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }
.ctx-menu button, .ctx-menu a { display: block; width: 100%; text-align: left; border: none; background: transparent; cursor: pointer; font-size: 13.5px; color: var(--front-text-body); padding: 9px 12px; border-radius: 8px; }
.ctx-menu button:hover, .ctx-menu a:hover { background: rgba(91,108,255,.1); color: var(--brand-primary); }
.post-layout { display: flex; gap: 24px; align-items: flex-start; }
.post-toc-side { width: 248px; flex-shrink: 0; align-self: flex-start; height: fit-content; position: sticky; top: 84px; background: var(--front-card-bg); border-radius: 14px; box-shadow: var(--front-shadow-sm); padding: 8px; max-height: calc(100vh - 110px); overflow-y: auto; border-top: 3px solid var(--brand-primary); }
.post-toc__title { display: flex; justify-content: space-between; align-items: center; width: 100%; border: none; background: transparent; cursor: pointer; font-size: 15px; font-weight: 700; color: var(--front-text-title); padding: 10px 12px; }
.toc-chevron { color: var(--front-text-muted); transition: transform .25s; }
.toc-chevron.open { transform: rotate(180deg); }
.toc-body { padding: 2px 4px 8px; }
.toc-row { display: flex; align-items: center; }
.toc-item { flex: 1; min-width: 0; text-align: left; border: none; background: transparent; cursor: pointer; border-radius: 8px; color: var(--front-text-secondary); transition: all .18s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toc-item.lv2 { font-size: 14px; font-weight: 600; color: var(--front-text-title); padding: 9px 10px; display: flex; align-items: center; gap: 9px; }
.toc-no { width: 20px; height: 20px; flex-shrink: 0; border-radius: 6px; background: rgba(91,108,255,.12); color: var(--brand-primary); font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
.toc-item.lv3, .toc-item.lv4, .toc-item.lv5 { font-size: 13px; padding: 7px 10px; display: block; }
.toc-item.lv4, .toc-item.lv5 { font-size: 12.5px; }
.toc-fold-spacer { flex: none; width: 24px; min-width: 24px; height: 24px; }

.toc-item:hover { background: rgba(91,108,255,.08); color: var(--brand-primary); transform: translateX(2px); }
.toc-fold { flex: none; width: 24px; min-width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; line-height: 1; border: none; background: transparent; color: var(--front-text-muted); cursor: pointer; padding: 0; transition: transform .25s; transform: rotate(-90deg); transform-origin: center; }
.toc-fold.open { transform: rotate(0deg); }
.post-layout .post-card { flex: 1; min-width: 0; }
@media (max-width: 900px) {
  .post-layout { flex-direction: column; gap: 14px; align-items: stretch; }
  .post-layout .post-card { width: 100%; }
  .post-toc-side { display: block; width: 100%; position: static; max-height: none; padding: 6px 8px; }
  .toc-body { max-height: 196px; overflow-y: auto; overscroll-behavior: contain; }
  .toc-item.lv2 { padding: 10px; }
  .toc-item.lv3, .toc-item.lv4, .toc-item.lv5 { padding-top: 9px; padding-bottom: 9px; }
}
.post-card {
  background: var(--front-card-bg); border-radius: 12px; padding: 36px 40px;
  box-shadow: var(--front-shadow-sm);
}
.post-taxonomy { display: flex; flex-direction: column; gap: 8px; margin: -8px 0 24px; }
.tax-row { display: flex; flex-wrap: wrap; gap: 6px; }
.tax-chip { font-size: 12.5px; font-weight: 600; padding: 5px 13px; transition: all .2s; }
.tax-chip.cat { background: linear-gradient(120deg,#5b6cff,#8a5cf6); color: #fff; border-radius: 6px 14px 6px 6px; box-shadow: 0 3px 10px rgba(91,108,255,.35); }
.tax-chip.col { background: linear-gradient(135deg,#16a34a,#22c55e); color: #fff; border: 1.5px solid transparent; border-radius: 4px; box-shadow: 0 3px 10px rgba(34,197,94,.35); }
.tax-chip.ser { background: linear-gradient(135deg,#d97706,#f59e0b); color: #fff; border: 1.5px solid transparent; border-radius: 20px; box-shadow: 0 3px 10px rgba(245,158,11,.35); }
.tax-chip.tag { background: rgba(139,92,246,.12); color: #8b5cf6; border-radius: 999px; }
.tax-chip:hover { transform: translateY(-1px); filter: brightness(1.05); }
.post-title { font-size: 27px; font-weight: 700; color: var(--front-text-title); line-height: 1.4; }
.post-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin: 16px 0 24px; padding-bottom: 20px; border-bottom: 1px solid var(--front-border-light); font-size: 13.5px; color: var(--front-text-muted); }
.mini-avatar {
  width: 26px; height: 26px; border-radius: 50%; color: #fff; font-size: 13px;
  background: linear-gradient(135deg, #5b6cff, #8a5cf6);
  display: inline-flex; align-items: center; justify-content: center;
}
.meta-link { color: var(--brand-primary); }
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
  .back-top { right: 16px; bottom: 20px; width: 44px; height: 44px; }
  .md-body { font-size: 15px; }
  .md-body .code-block code { font-size: 12.5px; }
  .md-body .code-line::before { width: 32px; margin-right: 10px; padding-right: 8px; }
  .post-taxonomy { margin-left: 0; flex-basis: 100%; }
  .tax-chip { padding: 6px 12px; }
  .post-nav__item { padding: 14px; min-height: 44px; }
  .back-top { position: fixed; z-index: 300; width: 46px; height: 46px; border-radius: 50%; border: none; cursor: pointer; background: linear-gradient(135deg,#5b6cff,#8a5cf6); color: #fff; font-size: 20px; font-weight: 700; box-shadow: 0 10px 26px rgba(91,108,255,.45); transition: all .2s; }
.back-top:hover { transform: translateY(-3px); }
.ctx-menu { position: fixed; z-index: 500; width: 190px; background: var(--front-card-bg); border: 1px solid var(--front-border-light); border-radius: 12px; box-shadow: 0 18px 44px rgba(15,23,42,.22); padding: 6px; animation: ctx-in .15s ease; }
@keyframes ctx-in { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }
.ctx-menu button, .ctx-menu a { display: block; width: 100%; text-align: left; border: none; background: transparent; cursor: pointer; font-size: 13.5px; color: var(--front-text-body); padding: 9px 12px; border-radius: 8px; }
.ctx-menu button:hover, .ctx-menu a:hover { background: rgba(91,108,255,.1); color: var(--brand-primary); }
.post-layout { display: flex; gap: 24px; align-items: flex-start; }
.post-toc-side { width: 248px; flex-shrink: 0; align-self: flex-start; height: fit-content; position: sticky; top: 84px; background: var(--front-card-bg); border-radius: 14px; box-shadow: var(--front-shadow-sm); padding: 8px; max-height: calc(100vh - 110px); overflow-y: auto; border-top: 3px solid var(--brand-primary); }
.post-toc__title { display: flex; justify-content: space-between; align-items: center; width: 100%; border: none; background: transparent; cursor: pointer; font-size: 15px; font-weight: 700; color: var(--front-text-title); padding: 10px 12px; }
.toc-chevron { color: var(--front-text-muted); transition: transform .25s; }
.toc-chevron.open { transform: rotate(180deg); }
.toc-body { padding: 2px 4px 8px; }
.toc-row { display: flex; align-items: center; }
.toc-item { flex: 1; min-width: 0; text-align: left; border: none; background: transparent; cursor: pointer; border-radius: 8px; color: var(--front-text-secondary); transition: all .18s; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.toc-item.lv2 { font-size: 14px; font-weight: 600; color: var(--front-text-title); padding: 9px 10px; display: flex; align-items: center; gap: 9px; }
.toc-no { width: 20px; height: 20px; flex-shrink: 0; border-radius: 6px; background: rgba(91,108,255,.12); color: var(--brand-primary); font-size: 12px; font-weight: 700; display: inline-flex; align-items: center; justify-content: center; }
.toc-item.lv3, .toc-item.lv4, .toc-item.lv5 { font-size: 13px; padding: 7px 10px; display: block; }
.toc-item.lv4, .toc-item.lv5 { font-size: 12.5px; }
.toc-fold-spacer { flex: none; width: 24px; min-width: 24px; height: 24px; }

.toc-item:hover { background: rgba(91,108,255,.08); color: var(--brand-primary); transform: translateX(2px); }
.toc-fold { flex: none; width: 24px; min-width: 24px; height: 24px; display: inline-flex; align-items: center; justify-content: center; font-size: 11px; line-height: 1; border: none; background: transparent; color: var(--front-text-muted); cursor: pointer; padding: 0; transition: transform .25s; transform: rotate(-90deg); transform-origin: center; }
.toc-fold.open { transform: rotate(0deg); }
.post-layout .post-card { flex: 1; min-width: 0; }
@media (max-width: 900px) {
  .post-layout { flex-direction: column; gap: 14px; align-items: stretch; }
  .post-layout .post-card { width: 100%; }
  .post-toc-side { display: block; width: 100%; position: static; max-height: none; padding: 6px 8px; }
  .toc-body { max-height: 196px; overflow-y: auto; overscroll-behavior: contain; }
  .toc-item.lv2 { padding: 10px; }
  .toc-item.lv3, .toc-item.lv4, .toc-item.lv5 { padding-top: 9px; padding-bottom: 9px; }
}
.post-card { padding: 24px 18px; }
  .post-taxonomy { display: flex; flex-direction: column; gap: 8px; margin: -8px 0 24px; }
.tax-row { display: flex; flex-wrap: wrap; gap: 6px; }
.tax-chip { font-size: 12.5px; font-weight: 600; padding: 5px 13px; transition: all .2s; }
.tax-chip.cat { background: linear-gradient(120deg,#5b6cff,#8a5cf6); color: #fff; border-radius: 6px 14px 6px 6px; box-shadow: 0 3px 10px rgba(91,108,255,.35); }
.tax-chip.col { background: linear-gradient(135deg,#16a34a,#22c55e); color: #fff; border: 1.5px solid transparent; border-radius: 4px; box-shadow: 0 3px 10px rgba(34,197,94,.35); }
.tax-chip.ser { background: linear-gradient(135deg,#d97706,#f59e0b); color: #fff; border: 1.5px solid transparent; border-radius: 20px; box-shadow: 0 3px 10px rgba(245,158,11,.35); }
.tax-chip.tag { background: rgba(139,92,246,.12); color: #8b5cf6; border-radius: 999px; }
.tax-chip:hover { transform: translateY(-1px); filter: brightness(1.05); }
.post-title { font-size: 22px; }
  .post-nav { flex-direction: column; }
}
.copy-toast { position: fixed; left: 50%; bottom: 36px; transform: translateX(-50%); z-index: 999;
  background: rgba(15,23,42,.92); color: #fff; font-size: 14px; font-weight: 700; padding: 12px 22px;
  border-radius: 999px; box-shadow: 0 16px 38px rgba(0,0,0,.35); animation: toast-in .25s ease; }
@keyframes toast-in { from { opacity: 0; transform: translate(-50%, 12px); } to { opacity: 1; transform: translate(-50%, 0); } }

@media (max-width: 900px) {
  .toc-fold, .toc-fold-spacer { width: 36px; min-width: 36px; height: 42px; }
  .toc-item { min-height: 44px; }
}
@media (max-width: 768px) {
  .post-title { overflow-wrap: anywhere; }
  .post-meta { font-size: 13px; row-gap: 4px; }
  .tax-chip { display: inline-flex; align-items: center; min-height: 36px; padding: 7px 13px; }
  .post-cover { max-height: 220px; margin-bottom: 18px; }
  .lightbox { padding: 12px; }
  .lightbox img { max-width: 100%; max-height: 92dvh; }
  .ctx-menu button, .ctx-menu a { padding: 12px; }
}
</style>
