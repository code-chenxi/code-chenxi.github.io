<script setup>
import { onMounted, ref } from 'vue'
import { t } from '../../i18n.js'
import { posts, categories, tags } from '../../posts.js'
import SiteLogo from './SiteLogo.vue'

// 封面页：照片背景 + 毛玻璃卡片，展示每日一言，点击进入博客首页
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
    <div class="cover__bg"></div>
    <div class="cover__veil"></div>
    <div class="cover__card">
      <div class="cover__avatar"><SiteLogo :size="92" :radius="14" /></div>
      <h1 class="cover__name">{{ t('siteName') }}</h1>
      <p class="cover__bio">{{ t('bio') }}</p>
      <div class="cover__quote"><span class="cover__mark">“</span>{{ quote }}<span class="cover__mark">”</span></div>
      <button class="cover__btn">{{ t('enterBlog') }} <span class="cover__arrow">→</span></button>
      <div class="cover__stats">
        <span><b>{{ posts.length }}</b> {{ t('posts') }}</span><i></i>
        <span><b>{{ categories.length }}</b> {{ t('categories') }}</span><i></i>
        <span><b>{{ tags.length }}</b> {{ t('tags') }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cover { position: fixed; inset: 0; z-index: 900; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: opacity .45s ease, transform .45s ease; overflow: hidden; }
.cover.leaving { opacity: 0; transform: scale(1.04); pointer-events: none; }
.cover__bg { position: absolute; inset: -4%; background: url('/cover-bg.jpg') center/cover no-repeat, linear-gradient(135deg, #1d2b53, #6d3a8a); animation: cover-zoom 18s ease-in-out infinite alternate; }
@keyframes cover-zoom { from { transform: scale(1); } to { transform: scale(1.08); } }
.cover__veil { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(10,14,30,.25), rgba(10,14,30,.55) 70%, rgba(10,14,30,.75)); backdrop-filter: blur(2px); }
.cover__card { position: relative; text-align: center; padding: 44px 52px 34px; margin: 20px; max-width: 560px; width: calc(100% - 40px);
  background: rgba(16,20,38,.42); border: 1px solid rgba(255,255,255,.22); border-radius: 26px;
  backdrop-filter: blur(18px) saturate(1.4); box-shadow: 0 30px 80px rgba(0,0,0,.45);
  animation: cover-in .8s cubic-bezier(.2,.8,.25,1) both; }
@keyframes cover-in { from { opacity: 0; transform: translateY(26px) scale(.98); } to { opacity: 1; transform: none; } }
.cover__avatar { display: flex; justify-content: center; }
.cover__avatar :deep(.site-logo) { border-radius: 20px; overflow: hidden; box-shadow: 0 14px 36px rgba(0,0,0,.45); }
.cover__name { color: #fff; font-size: 38px; letter-spacing: 5px; margin: 20px 0 8px; text-shadow: 0 4px 24px rgba(0,0,0,.4); }
.cover__bio { color: rgba(255,255,255,.82); font-size: 14.5px; line-height: 1.8; margin: 0 auto; max-width: 430px; }
.cover__quote { color: #fff; font-size: 18px; line-height: 1.9; margin: 24px auto 6px; max-width: 470px; font-weight: 600; }
.cover__mark { color: #7dd3fc; font-size: 24px; padding: 0 2px; }
.cover__btn { margin-top: 26px; border: none; cursor: pointer; color: #fff; font-size: 16px; font-weight: 700; letter-spacing: 2px;
  padding: 13px 38px; border-radius: 999px; background: linear-gradient(135deg, #5b6cff, #8a5cf6 55%, #a855f7);
  box-shadow: 0 14px 34px rgba(124,92,246,.5); transition: transform .2s ease, box-shadow .2s ease; }
.cover__btn:hover { transform: translateY(-2px); box-shadow: 0 18px 40px rgba(124,92,246,.65); }
.cover__arrow { display: inline-block; animation: cover-arrow 1.4s ease-in-out infinite; }
@keyframes cover-arrow { 0%,100% { transform: translateX(0); } 50% { transform: translateX(4px); } }
.cover__stats { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 28px; color: rgba(255,255,255,.75); font-size: 13px; }
.cover__stats b { color: #fff; font-size: 17px; margin-right: 4px; }
.cover__stats i { width: 1px; height: 16px; background: rgba(255,255,255,.3); }
.cover__hint { position: absolute; bottom: 26px; left: 0; right: 0; text-align: center; color: rgba(255,255,255,.65); font-size: 13px; letter-spacing: 4px; margin: 0; animation: cover-bob 1.6s ease-in-out infinite; }
@keyframes cover-bob { 0%,100% { transform: translateY(0); opacity: .6; } 50% { transform: translateY(6px); opacity: 1; } }
@media (max-width: 640px) {
  .cover__card { padding: 30px 22px 26px; margin: 14px; width: calc(100% - 28px); border-radius: 22px; }
  .cover__name { font-size: 27px; letter-spacing: 2px; margin: 16px 0 6px; }
  .cover__bio { font-size: 13.5px; }
  .cover__quote { font-size: 15.5px; margin: 18px auto 2px; }
  .cover__btn { margin-top: 20px; padding: 13px 34px; min-height: 48px; }
  .cover__stats { gap: 12px; margin-top: 22px; }
}
</style>
