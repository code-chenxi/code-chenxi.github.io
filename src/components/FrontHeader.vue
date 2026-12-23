<script setup>
import { ref } from 'vue'
import { site } from '../posts.js'
import { t, lang, toggleLang } from '../i18n.js'

defineProps({ active: { type: String, default: 'home' }, theme: { type: String, default: 'light' } })
defineEmits(['toggle-theme'])

const nav = [
  { key: 'home', href: '#/' }, { key: 'archive', href: '#/archive' },
  { key: 'category', href: '#/category' }, { key: 'tag', href: '#/tag' },
  { key: 'about', href: '#/about' }
]
const drawer = ref(false)
</script>

<template>
  <header class="front-header">
    <div class="front-header__inner">
      <a class="logo-text" href="#/">
        <span class="logo-badge">晨</span>
        <span class="logo-name">{{ site.name }}</span>
      </a>
      <nav class="front-header__nav">
        <a v-for="n in nav" :key="n.key" class="nav-item" :class="{ active: active === n.key }" :href="n.href">{{ t(n.key) }}</a>
      </nav>
      <div class="front-header__actions">
        <button class="lang-btn" :title="lang === 'zh' ? 'Switch to English' : '切换到中文'" @click="toggleLang">{{ lang === 'zh' ? 'EN' : '中' }}</button>
        <button class="icon-btn" :title="theme === 'dark' ? t('toLight') : t('toDark')" @click="$emit('toggle-theme')">
          <svg v-if="theme !== 'dark'" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
          <svg v-else viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>
        <button class="icon-btn menu-btn" :title="t('menu')" @click="drawer = !drawer">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
      </div>
    </div>
    <nav v-if="drawer" class="front-header__drawer">
      <a v-for="n in nav" :key="n.key" class="drawer-item" :class="{ active: active === n.key }" :href="n.href" @click="drawer = false">{{ t(n.key) }}</a>
    </nav>
  </header>
</template>

<style scoped>
.front-header {
  position: sticky; top: 0; z-index: 100;
  background: var(--front-header-bg); backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--front-border-light);
}
.front-header__inner {
  max-width: 1400px; margin: 0 auto; padding: 0 16px;
  display: flex; align-items: center; height: 56px;
}
.logo-text { display: inline-flex; align-items: center; gap: 8px; font-size: 20px; font-weight: 700; color: var(--el-color-primary); letter-spacing: 1px; white-space: nowrap; }
.logo-badge {
  width: 30px; height: 30px; border-radius: 8px; background: linear-gradient(135deg, #409eff, #6366f1);
  color: #fff; font-size: 16px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.front-header__nav { display: flex; align-items: center; flex: 1; justify-content: center; }
.nav-item {
  padding: 6px 14px; border-radius: 6px; font-size: 14px; color: var(--front-text-secondary);
  transition: all 0.2s; white-space: nowrap;
}
.nav-item:hover { background: var(--front-hover-bg); color: var(--el-color-primary); }
.nav-item.active { color: var(--el-color-primary); font-weight: 600; }
.front-header__actions { display: flex; align-items: center; gap: 6px; margin-left: auto; }
.icon-btn {
  width: 36px; height: 36px; border: none; background: transparent; border-radius: 8px;
  color: var(--front-text-secondary); cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}
.icon-btn:hover { background: var(--front-hover-bg); color: var(--el-color-primary); }
.lang-btn { height: 36px; min-width: 40px; padding: 0 10px; border: 1px solid var(--front-border-light); background: transparent; border-radius: 8px; color: var(--front-text-secondary); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
.lang-btn:hover { background: var(--front-hover-bg); color: var(--el-color-primary); border-color: rgba(64,158,255,.35); }
.menu-btn { display: none; }
.front-header__drawer { display: none; }
@media (max-width: 768px) {
  .front-header__nav { display: none; }
  .menu-btn { display: inline-flex; }
  .logo-name { font-size: 17px; }
  .front-header__drawer {
    display: flex; flex-direction: column; padding: 8px 16px 14px;
    background: var(--front-header-bg); border-top: 1px solid var(--front-border-light);
  }
  .drawer-item { padding: 10px 8px; font-size: 15px; color: var(--front-text-secondary); border-radius: 8px; }
  .drawer-item.active { color: var(--el-color-primary); font-weight: 600; background: var(--front-hover-bg); }
}
</style>
