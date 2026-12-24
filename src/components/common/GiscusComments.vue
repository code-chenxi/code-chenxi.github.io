<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { lang } from '../../i18n.js'

// giscus 评论：说说/留言/文章三类用不同 Discussion 分类 + term 前缀区分
// 说说: Ideas + moment-<issue>；留言: General + guestbook；文章: Show and tell + post-<slug>
const props = defineProps({
  term: { type: String, required: true },
  category: { type: String, default: 'General' },
  categoryId: { type: String, default: 'DIC_kwDOWeS78c4DOOgk' }
})
const box = ref(null)
const themeUrl = () =>
  'https://code-chenxi.github.io/giscus-' +
  (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light') +
  '.css?v=20261224b'
let observer = null
onMounted(() => {
  const s = document.createElement('script')
  s.src = 'https://giscus.app/client.js'
  s.async = true
  s.crossOrigin = 'anonymous'
  const attrs = {
    'data-repo': 'code-chenxi/code-chenxi.github.io',
    'data-repo-id': 'R_kgDOWeS78Q',
    'data-category': props.category,
    'data-category-id': props.categoryId,
    'data-mapping': 'specific',
    'data-term': props.term,
    'data-strict': '0',
    'data-reactions-enabled': '0',
    'data-emit-metadata': '0',
    'data-input-position': 'top',
    'data-theme': themeUrl(),
    'data-lang': lang.value === 'en' ? 'en' : 'zh-CN',
    'data-loading': 'lazy'
  }
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v)
  box.value?.appendChild(s)
  // 站点切换深浅色时同步 giscus iframe 主题，避免深底压深字
  observer = new MutationObserver(() => {
    const iframe = box.value?.querySelector('iframe.giscus-frame')
    iframe?.contentWindow?.postMessage(
      { giscus: { setConfig: { theme: themeUrl() } } },
      'https://giscus.app'
    )
  })
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
})
onUnmounted(() => observer?.disconnect())
</script>

<template>
  <div ref="box" class="giscus-box"></div>
</template>

<style scoped>
.giscus-box { margin-top: 14px; min-height: 120px; }
</style>
