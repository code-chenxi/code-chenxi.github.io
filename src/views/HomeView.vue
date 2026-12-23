<script setup>
const openSearch = () => dispatchEvent(new Event('open-search'))
import { t } from '../i18n.js'
import { computed, ref } from 'vue'
import { posts } from '../posts.js'
import ArticleCard from '../components/ArticleCard.vue'

const keyword = ref('')
const list = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return posts
  return posts.filter((p) =>
    p.title.toLowerCase().includes(k) || p.summary.toLowerCase().includes(k) ||
    p.category.includes(k) || p.tags.some((t) => t.toLowerCase().includes(k)))
})
const banner = computed(() => posts[0])
</script>

<template>
  <div>
    <!-- 轮播 Banner 位：原站是轮播图，这里用{{ t('latest') }}做一张大横幅 -->
    <a v-if="banner && !keyword" class="banner-item" :href="`#/post/${banner.slug}`">
      <div class="banner-item__content">
        <div class="banner-item__badge">{{ t('latest') }}</div>
        <h2 class="banner-item__title">{{ banner.title }}</h2>
        <p class="banner-item__desc">{{ banner.summary }}</p>
        <span class="banner-item__btn">{{ t('readMore') }}</span>
      </div>
    </a>

    <div class="search-row">
      <input class="search-input" type="search" readonly :placeholder="t('searchPh')" @click="openSearch()" @focus="openSearch()" />
    </div>

    <ArticleCard v-for="p in list" :key="p.slug" :post="p" />
    <div v-if="!list.length" class="empty-tip">{{ t('noResult') }}</div>
  </div>
</template>

<style scoped>
.banner-item {
  display: block; border-radius: 12px; overflow: hidden; margin-bottom: 20px;
  background: linear-gradient(120deg, rgba(24, 38, 66, 0.92), rgba(64, 158, 255, 0.75) 60%, rgba(99, 102, 241, 0.8));
  box-shadow: var(--front-shadow-sm); transition: transform 0.2s, box-shadow 0.2s;
}
.banner-item:hover { transform: translateY(-2px); box-shadow: 0 6px 18px var(--front-shadow-color); }
.banner-item__content { padding: 44px 40px 40px; color: #fff; }
.banner-item__badge {
  display: inline-block; font-size: 12px; padding: 3px 12px; border-radius: 999px;
  background: rgba(255, 255, 255, 0.22); backdrop-filter: blur(4px); margin-bottom: 14px;
}
.banner-item__title { font-size: 28px; font-weight: 700; line-height: 1.35; margin-bottom: 10px; }
.banner-item__desc {
  font-size: 14.5px; line-height: 1.75; color: rgba(255, 255, 255, 0.88); max-width: 640px;
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
}
.banner-item__btn {
  display: inline-block; margin-top: 18px; padding: 7px 20px; border-radius: 999px;
  background: #fff; color: #2f7fd6; font-size: 13.5px; font-weight: 600;
}
.search-row { margin-bottom: 16px; }
.search-input {
  width: 100%; padding: 11px 16px; border-radius: 10px; font-size: 14px;
  border: 1px solid var(--front-border-light); background: var(--front-card-bg);
  color: var(--front-text-body); outline: none; box-shadow: var(--front-shadow-sm);
  transition: border-color 0.2s;
}
.search-input:focus { border-color: var(--el-color-primary); }
.search-input::placeholder { color: var(--front-text-faint); }
@media (max-width: 768px) {
  .banner-item__content { padding: 28px 22px 26px; }
  .banner-item__title { font-size: 21px; }
}
</style>
