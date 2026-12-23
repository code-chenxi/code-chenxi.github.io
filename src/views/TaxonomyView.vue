<script setup>
import { computed } from 'vue'
import { posts, categories, tags } from '../posts.js'
import ArticleCard from '../components/ArticleCard.vue'

const props = defineProps({
  kind: { type: String, required: true }, // category | tag
  name: { type: String, default: '' }
})
const isCat = computed(() => props.kind === 'category')
const items = computed(() => (isCat.value ? categories : tags))
const list = computed(() =>
  posts.filter((p) => (isCat.value ? p.category === props.name : p.tags.includes(props.name))))
</script>

<template>
  <div>
    <template v-if="!name">
      <h2 class="page-title">{{ isCat ? '分类' : '标签' }} <small>共 {{ items.length }} 个</small></h2>
      <div class="tax-grid">
        <a v-for="it in items" :key="it.name" class="tax-card" :href="`#/${kind}/${encodeURIComponent(it.name)}`">
          <span class="tax-name">{{ isCat ? it.name : '# ' + it.name }}</span>
          <span class="tax-count">{{ it.count }} 篇</span>
        </a>
      </div>
      <div v-if="!items.length" class="empty-tip">暂无{{ isCat ? '分类' : '标签' }}。</div>
    </template>
    <template v-else>
      <h2 class="page-title">{{ isCat ? name : '# ' + name }} <small>{{ list.length }} 篇文章</small></h2>
      <ArticleCard v-for="p in list" :key="p.slug" :post="p" />
      <div v-if="!list.length" class="empty-tip">这个{{ isCat ? '分类' : '标签' }}下还没有文章。</div>
    </template>
  </div>
</template>

<style scoped>
.tax-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
.tax-card {
  background: var(--front-card-bg); border-radius: 12px; padding: 22px 20px;
  box-shadow: var(--front-shadow-sm); display: flex; flex-direction: column; gap: 6px;
  transition: transform 0.2s, box-shadow 0.2s;
}
.tax-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px var(--front-shadow-color); }
.tax-name { font-size: 16px; font-weight: 600; color: var(--front-text-title); }
.tax-card:hover .tax-name { color: var(--el-color-primary); }
.tax-count { font-size: 13px; color: var(--front-text-muted); }
</style>
