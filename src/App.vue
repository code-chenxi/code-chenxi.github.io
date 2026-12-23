<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import FrontHeader from './components/FrontHeader.vue'
import FrontSidebar from './components/FrontSidebar.vue'
import FrontFooter from './components/FrontFooter.vue'
import HomeView from './views/HomeView.vue'
import PostView from './views/PostView.vue'
import ArchiveView from './views/ArchiveView.vue'
import TaxonomyView from './views/TaxonomyView.vue'
import AboutView from './views/AboutView.vue'
import StaticPages from './views/StaticPages.vue'
import { t } from './i18n.js'

// 轻量 hash 路由：GitHub Pages 静态托管下刷新不 404
const route = ref(parse())
function parse() {
  const h = location.hash.replace(/^#/, '') || '/'
  const parts = h.split('/').filter(Boolean).map(decodeURIComponent)
  return parts
}
function onHash() {
  route.value = parse()
  window.scrollTo({ top: 0 })
}
onMounted(() => addEventListener('hashchange', onHash))
onUnmounted(() => removeEventListener('hashchange', onHash))

const page = computed(() => route.value[0] || 'home')
const param = computed(() => route.value[1] || '')
const active = computed(() => (page.value === 'post' ? 'home' : page.value))

const theme = ref(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
function toggleTheme() {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try { localStorage.setItem('blog-theme', theme.value) } catch (e) {}
}
</script>

<template>
  <FrontHeader :active="active" :theme="theme" @toggle-theme="toggleTheme" />
  <main class="front-main">
    <div class="front-main__inner">
      <div class="front-main__left">
        <HomeView v-if="page === 'home'" />
        <PostView v-else-if="page === 'post'" :slug="param" />
        <ArchiveView v-else-if="page === 'archive'" />
        <TaxonomyView v-else-if="page === 'category'" kind="category" :name="param" />
        <TaxonomyView v-else-if="page === 'tag'" kind="tag" :name="param" />
        <AboutView v-else-if="page === 'about'" />
        <StaticPages v-else-if="['column', 'series', 'moment', 'hot', 'resource', 'message', 'link', 'friend', 'search'].includes(page)" :kind="page" :name="param" />
        <div v-else class="empty-tip">{{ t('pageNotFound') }}<a href="#/" style="color: var(--el-color-primary)">{{ t('backHome') }}</a>。</div>
      </div>
      <div class="front-main__right">
        <FrontSidebar />
      </div>
    </div>
  </main>
  <FrontFooter />
</template>
