<script setup>
import { onMounted, ref } from 'vue'
import { t } from '../i18n.js'

// 每日一言：酷酷API sjyy 优先，无 CORS 头时用本地语录兜底，点刷新换一条
const local = [
  '种一棵树最好的时间是十年前，其次是现在。',
  '爱情会离开你，但数学不会，不会就是不会。',
  '代码是写给人看的，顺便能在机器上运行。',
  '先完成，再完美。',
  '慢就是快，少就是多。',
  '把复杂的事情做简单，把简单的事情做极致。'
]
const quote = ref(local[new Date().getDate() % local.length])
const spinning = ref(false)

async function refresh() {
  spinning.value = true
  try {
    const r = await fetch('https://api.zxki.cn/api/sjyy')
    const text = (await r.text()).trim()
    if (text && text.length < 120) quote.value = text
    else throw new Error('bad quote')
  } catch (e) {
    let next = quote.value
    while (next === quote.value) next = local[Math.floor(Math.random() * local.length)]
    quote.value = next
  } finally {
    setTimeout(() => (spinning.value = false), 400)
  }
}
onMounted(refresh)
</script>

<template>
  <div class="sidebar-card quote-card">
    <div class="quote-head">
      <span>💬 {{ t('quote') }}</span>
      <button class="quote-refresh" :class="{ spinning }" :title="t('refresh')" @click="refresh">↻</button>
    </div>
    <p class="quote-text">「{{ quote }}」</p>
  </div>
</template>

<style scoped>
.quote-head { display: flex; justify-content: space-between; align-items: center; font-size: 15px; font-weight: 600; color: var(--front-text-title); margin-bottom: 10px; }
.quote-refresh { border: none; background: var(--front-soft-bg); color: var(--front-text-muted); width: 26px; height: 26px; border-radius: 50%; cursor: pointer; font-size: 15px; line-height: 1; transition: all .2s; }
.quote-refresh:hover { color: var(--el-color-primary); }
.quote-refresh.spinning { animation: quote-spin .5s linear; }
@keyframes quote-spin { to { transform: rotate(360deg); } }
.quote-text { font-size: 14px; line-height: 1.8; color: var(--front-text-secondary); }
</style>
