<script setup>
import { onMounted, ref } from 'vue'
import { t } from '../i18n.js'
import SiteLogo from './SiteLogo.vue'

// 封面页：加载完成后展示每日一言，点击进入博客首页
const emit = defineEmits(['enter'])
const leaving = ref(false)
const local = [
  '种一棵树最好的时间是十年前，其次是现在。',
  '爱情会离开你，但数学不会，不会就是不会。',
  '代码是写给人看的，顺便能在机器上运行。',
  '先完成，再完美。',
  '慢就是快，少就是多。'
]
const quote = ref(local[new Date().getDate() % local.length])

onMounted(async () => {
  try {
    const r = await fetch('https://api.zxki.cn/api/sjyy')
    const text = (await r.text()).trim()
    if (text && text.length < 120) quote.value = text
  } catch (e) { /* 本地兜底 */ }
})

function enter() {
  leaving.value = true
  setTimeout(() => emit('enter'), 450)
}
</script>

<template>
  <div class="cover" :class="{ leaving }" @click="enter">
    <div class="cover__inner">
      <SiteLogo :size="84" />
      <h1 class="cover__name">{{ t('siteName') }}</h1>
      <p class="cover__quote">「{{ quote }}」</p>
      <p class="cover__hint">{{ t('enterBlog') }} ↓</p>
    </div>
  </div>
</template>

<style scoped>
.cover {
  position: fixed; inset: 0; z-index: 900; cursor: pointer;
  display: flex; align-items: center; justify-content: center;
  background:
    radial-gradient(900px 500px at 85% -10%, rgba(236,72,153,.45), transparent 60%),
    radial-gradient(800px 480px at 8% 110%, rgba(64,158,255,.5), transparent 60%),
    linear-gradient(135deg, #1d2b53 0%, #3b2f6e 55%, #6d3a8a 100%);
  transition: opacity .45s ease, transform .45s ease;
}
.cover.leaving { opacity: 0; transform: scale(1.04); pointer-events: none; }
.cover__inner { text-align: center; padding: 24px; animation: cover-in .8s ease both; }
@keyframes cover-in { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
.cover__inner :deep(.site-logo) { margin: 0 auto; box-shadow: 0 18px 44px rgba(0,0,0,.35); }
.cover__name { color: #fff; font-size: 40px; letter-spacing: 4px; margin: 26px 0 18px; text-shadow: 0 4px 24px rgba(0,0,0,.35); }
.cover__quote { color: rgba(255,255,255,.88); font-size: 17px; line-height: 1.9; max-width: 560px; margin: 0 auto; }
.cover__hint { color: rgba(255,255,255,.65); font-size: 13.5px; letter-spacing: 3px; margin-top: 44px; animation: cover-bob 1.6s ease-in-out infinite; }
@keyframes cover-bob { 0%,100% { transform: translateY(0); opacity: .65; } 50% { transform: translateY(6px); opacity: 1; } }
@media (max-width: 640px) { .cover__name { font-size: 30px; } .cover__quote { font-size: 15px; } }
</style>
