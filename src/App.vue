<script setup>
import { computed, defineAsyncComponent, onMounted, onUnmounted, ref, watch } from 'vue'
import FrontHeader from './components/layout/FrontHeader.vue'
import FrontSidebar from './components/layout/FrontSidebar.vue'
import FrontFooter from './components/layout/FrontFooter.vue'
import HomeView from './views/HomeView.vue'
const PostView = defineAsyncComponent(() => import('./views/PostView.vue'))
const ArchiveView = defineAsyncComponent(() => import('./views/ArchiveView.vue'))
const TaxonomyView = defineAsyncComponent(() => import('./views/TaxonomyView.vue'))
const AboutView = defineAsyncComponent(() => import('./views/AboutView.vue'))
const StaticPages = defineAsyncComponent(() => import('./views/StaticPages.vue'))
const MusicView = defineAsyncComponent(() => import('./views/MusicView.vue'))
const NewsView = defineAsyncComponent(() => import('./views/NewsView.vue'))
import SearchDialog from './components/common/SearchDialog.vue'
import CoverPage from './components/common/CoverPage.vue'
import { t, lang } from './i18n.js'

// 轻量 hash 路由：GitHub Pages 静态托管下刷新不 404
const route = ref(parse())
function parse() {
  const h = location.hash.replace(/^#/, '') || '/'
  const parts = h.split('/').filter(Boolean).map(decodeURIComponent)
  // 旧 slug 别名（2026-12-25 删复习版、去 -detail-）：#/post/stageN-(detail|brief)-* -> #/post/stageN-*
  if (parts[0] === 'post' && parts[1]) {
    const m = parts[1].match(/^(stage\d)-(?:detail|brief)-(.+)$/)
    if (m) {
      parts[1] = `${m[1]}-${m[2]}`
      history.replaceState(null, '', `#/post/${parts[1]}`)
    }
  }
  return parts
}
function onHash() {
  route.value = parse()
  window.scrollTo({ top: 0 })
}
onMounted(() => addEventListener('hashchange', onHash))
onUnmounted(() => removeEventListener('hashchange', onHash))

const page = computed(() => route.value[0] || 'home')
// 封面页：仅整页刷新/首次打开且落在首页时展示；站内点首页不显示，深链直达内页不拦
const showCover = ref(page.value === 'home')
function enterBlog() {
  showCover.value = false
}
const param = computed(() => route.value[1] || '')
const active = computed(() => (page.value === 'post' ? 'home' : page.value))
const TITLES = { home: '', archive: 'archive', category: 'category', tag: 'tag', column: 'column', series: 'series',
  moment: 'moment', hot: 'hot', resource: 'resource', message: 'message', link: 'link', friend: 'friend',
  music: 'music', news: 'aiNews', about: 'about', post: '' }
watch([page, param, lang], () => {
  const key = TITLES[page.value]
  document.title = key ? `${t(key)} · ${t('siteName')}` : t('siteName')
}, { immediate: true })


const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
function toggleTheme() {
  const apply = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme.value
    try { localStorage.setItem('blog-theme', theme.value) } catch (e) {}
  }
  const root = document.documentElement
  root.classList.add('theme-animating')
  setTimeout(() => root.classList.remove('theme-animating'), 600)
  // 支持 View Transition 的浏览器整页交叉淡化，不支持的走 CSS 颜色过渡
  if (document.startViewTransition) document.startViewTransition(apply)
  else apply()
}
</script>

<template>
  <CoverPage v-if="showCover" @enter="enterBlog" />
  <!-- 音乐馆：独立全屏页，无博客页头/页脚/侧栏 -->
  <MusicView v-if="page === 'music'" />
  <template v-else>
  <FrontHeader :active="active" :theme="theme" @toggle-theme="toggleTheme" />
  <main class="front-main" :class="{ 'front-main--home': page === 'home', 'front-main--full': page === 'music' }">
    <div class="front-main__inner">
      <div class="front-main__left">
        <HomeView v-if="page === 'home'" />
        <PostView v-else-if="page === 'post'" :slug="param" />
        <ArchiveView v-else-if="page === 'archive'" />
        <TaxonomyView v-else-if="page === 'category'" kind="category" :name="param" />
        <TaxonomyView v-else-if="page === 'tag'" kind="tag" :name="param" />
        <AboutView v-else-if="page === 'about'" />
        <NewsView v-else-if="page === 'news'" />
        <StaticPages v-else-if="['column', 'series', 'moment', 'hot', 'resource', 'message', 'link', 'friend'].includes(page)" :kind="page" :name="param" :theme="theme" />
        <div v-else class="not-found">
          <div class="not-found__code">404</div>
          <h2>{{ t('pageNotFound') }}</h2>
          <p>{{ t('notFoundDesc') }}</p>
          <div class="not-found__actions">
            <a class="not-found__btn primary" href="#/">🏠 {{ t('backHome') }}</a>
            <a class="not-found__btn" href="#/archive">📅 {{ t('archive') }}</a>
          </div>
        </div>
      </div>
      <div v-if="page !== 'post' && page !== 'music' && page !== 'about'" class="front-main__right">
        <FrontSidebar :show-moments="page === 'home'" />
      </div>
    </div>
  </main>
  <FrontFooter />
  </template>
  <SearchDialog />
</template>
