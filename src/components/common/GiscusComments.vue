<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { lang } from '../../i18n.js'

// giscus 评论：说说/留言/文章三类用不同 Discussion 分类 + term 前缀区分
// 说说: Moments + moment-<term>；留言: Guestbook + guestbook；文章: Posts + post-<slug>
const props = defineProps({
  term: { type: String, required: true },
  category: { type: String, default: 'Guestbook' },
  categoryId: { type: String, default: 'DIC_kwDOWeS78c4DOOgk' }
})
const box = ref(null)
const themeUrl = () =>
  'https://code-chenxi.github.io/giscus-' +
  (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light') +
  '.css?v=20261224f'

// 站点自写 emoji 区：giscus 是跨域 iframe，站点 JS 写不进它的输入框，
// 所以点选的 emoji 累积成一串并复制到剪贴板，粘贴进评论框即成为评论内容的一部分。
const EMOJIS = [
  '😀', '😄', '😂', '🤣', '😊', '😍', '🥰', '😘', '😎', '🤔',
  '😅', '😭', '🥺', '😴', '🤯', '🥳', '😇', '🙃', '😏', '🤨',
  '👍', '👏', '🙏', '💪', '👀', '❤️', '🔥', '✨', '🎉', '🌅',
  '☕', '🍵', '🍜', '🎵', '📚', '💻', '🚗', '🌸', '🌙', '⭐',
  '💯', '✅', '❌', '❓', '💡', '📌', '🫡', '🤝', '🙌', '🫶'
]
const pickerOpen = ref(false)
const picked = ref('')
const status = ref('')
const isEn = computed(() => lang.value === 'en')
let statusTimer = null

async function copyPicked() {
  if (!picked.value) return
  try {
    await navigator.clipboard.writeText(picked.value)
    status.value = isEn.value
      ? `Copied ${picked.value} — paste it into the comment box below`
      : `已复制 ${picked.value}，粘贴到下方评论框即可`
  } catch {
    status.value = isEn.value
      ? 'Copy failed — select the emoji above and copy manually'
      : '复制失败，手动选中上方表情复制吧'
  }
  clearTimeout(statusTimer)
  statusTimer = setTimeout(() => { status.value = '' }, 4000)
}
function pick(emoji) {
  picked.value += emoji
  copyPicked()
}
function clearPicked() {
  picked.value = ''
  status.value = ''
}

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
onUnmounted(() => {
  observer?.disconnect()
  clearTimeout(statusTimer)
})
</script>

<template>
  <div class="giscus-wrap">
    <div class="emoji-bar">
      <button type="button" class="emoji-toggle" :aria-expanded="pickerOpen" @click="pickerOpen = !pickerOpen">
        😀 {{ isEn ? 'Emoji' : '表情' }}
      </button>
      <span v-if="picked" class="emoji-picked" :title="isEn ? 'Click to copy again' : '点一下再复制一次'" @click="copyPicked">{{ picked }}</span>
      <button v-if="picked" type="button" class="emoji-clear" @click="clearPicked">{{ isEn ? 'Clear' : '清空' }}</button>
      <span v-if="status" class="emoji-status">{{ status }}</span>
      <span v-else-if="pickerOpen" class="emoji-hint">
        {{ isEn ? 'Pick emoji to copy, then paste into your comment' : '点选表情自动复制，粘贴进评论就是内容的一部分' }}
      </span>
    </div>
    <div v-if="pickerOpen" class="emoji-panel">
      <button v-for="e in EMOJIS" :key="e" type="button" class="emoji-btn" @click="pick(e)">{{ e }}</button>
    </div>
    <div ref="box" class="giscus-box"></div>
  </div>
</template>

<style scoped>
.giscus-wrap { margin-top: 14px; }
.giscus-box { min-height: 120px; }
.emoji-bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 10px; }
.emoji-toggle {
  border: 1px solid rgba(138, 92, 246, .45); cursor: pointer;
  background: linear-gradient(135deg, rgba(91, 108, 255, .14), rgba(168, 85, 247, .14) 55%, rgba(255, 154, 98, .18));
  color: #6d4ce0; font-weight: 800; font-size: 14px;
  padding: 7px 16px; border-radius: 999px; transition: transform .15s, box-shadow .15s;
}
.emoji-toggle:hover { transform: translateY(-1px); box-shadow: 0 6px 18px rgba(138, 92, 246, .28); }
.emoji-picked {
  font-size: 20px; line-height: 1.3; cursor: pointer; word-break: break-all;
  background: rgba(138, 92, 246, .1); border: 1px dashed rgba(138, 92, 246, .45);
  border-radius: 12px; padding: 4px 12px;
}
.emoji-clear {
  border: none; background: transparent; cursor: pointer;
  color: #8a5cf6; font-weight: 700; font-size: 13px; padding: 4px 6px;
}
.emoji-status { font-size: 13px; font-weight: 700; color: #7c5cd6; }
.emoji-hint { font-size: 13px; color: #9a93b8; }
.emoji-panel {
  display: grid; grid-template-columns: repeat(10, 1fr); gap: 4px;
  padding: 12px; margin-bottom: 12px; border-radius: 18px;
  background: linear-gradient(160deg, rgba(255, 255, 255, .82), rgba(255, 247, 237, .82));
  border: 1px solid rgba(138, 92, 246, .3);
  box-shadow: 0 12px 32px rgba(138, 92, 246, .16);
}
.emoji-btn {
  border: none; background: transparent; cursor: pointer;
  font-size: 22px; line-height: 1.4; padding: 6px 0; border-radius: 12px;
  transition: background .12s, transform .12s;
}
.emoji-btn:hover { background: rgba(138, 92, 246, .14); transform: scale(1.18); }
:global([data-theme='dark'] .emoji-toggle) { color: #c4b5fd; border-color: rgba(167, 139, 250, .55); }
:global([data-theme='dark'] .emoji-picked) { background: rgba(167, 139, 250, .14); }
:global([data-theme='dark'] .emoji-status) { color: #c4b5fd; }
:global([data-theme='dark'] .emoji-panel) {
  background: linear-gradient(160deg, rgba(36, 31, 74, .96), rgba(27, 24, 56, .96)) !important;
  border-color: rgba(167, 139, 250, .4) !important;
  box-shadow: 0 12px 32px rgba(0, 0, 0, .4) !important;
}
:global([data-theme='dark'] .emoji-btn:hover) { background: rgba(167, 139, 250, .2); }
@media (max-width: 640px) {
  .emoji-panel { grid-template-columns: repeat(8, 1fr); }
  .emoji-btn { font-size: 20px; }
}
</style>
