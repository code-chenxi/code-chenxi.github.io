<script setup>
import { onMounted, ref } from 'vue'
import { lang } from '../../i18n.js'

// giscus 评论：说说/留言/文章三类用不同 Discussion 分类 + term 前缀区分
// 说说: Ideas + moment-<issue>；留言: General + guestbook；文章: Show and tell + post-<slug>
const props = defineProps({
  term: { type: String, required: true },
  category: { type: String, default: 'General' },
  categoryId: { type: String, default: 'DIC_kwDOWeS78c4DOOgk' }
})
const box = ref(null)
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
    'data-reactions-enabled': '1',
    'data-emit-metadata': '0',
    'data-input-position': 'top',
    'data-theme': 'https://code-chenxi.github.io/giscus-' + (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light') + '.css',
    'data-lang': lang.value === 'en' ? 'en' : 'zh-CN',
    'data-loading': 'lazy'
  }
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v)
  box.value?.appendChild(s)
})
</script>

<template>
  <div ref="box" class="giscus-box"></div>
</template>

<style scoped>
.giscus-box { margin-top: 14px; min-height: 120px; }
</style>
