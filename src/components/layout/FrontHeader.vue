<script setup>
import { ref } from 'vue'
import { site } from '../../posts.js'
import { t, lang, setLang } from '../../i18n.js'
import SiteLogo from '../common/SiteLogo.vue'
import NavWeather from './NavWeather.vue'

const { active } = defineProps({ active: { type: String, default: 'home' }, theme: { type: String, default: 'light' } })
defineEmits(['toggle-theme'])

// 父子菜单：照原 chenxi-blog 的归档/关于下拉思路，把能静态化的页面分组收纳
const nav = [
  { key: 'home', emoji: '🏠', href: '#/' },
  { key: 'navArticles', emoji: '📝', children: [
    { key: 'archive', emoji: '📅', href: '#/archive', icon: 'archive' }, { key: 'category', emoji: '🧩', href: '#/category', icon: 'folder' },
    { key: 'tag', emoji: '🏷️', href: '#/tag', icon: 'tag' }, { key: 'hot', emoji: '🔥', href: '#/hot', icon: 'flame' }
  ] },
  { key: 'navColumns', emoji: '📦', children: [
    { key: 'column', emoji: '📚', href: '#/column', icon: 'book' }, { key: 'series', emoji: '🧵', href: '#/series', icon: 'layers' }
  ] },
  { key: 'music', emoji: '🎵', href: '#/music' },
  { key: 'aiNews', emoji: '📰', href: '#/news' },
  { key: 'navMoments', emoji: '🌊', children: [
    { key: 'moment', emoji: '💭', href: '#/moment', icon: 'moment' }, { key: 'message', emoji: '📮', href: '#/message', icon: 'message' }
  ] },
  { key: 'navResources', emoji: '🧰', children: [
    { key: 'resource', emoji: '🚀', href: '#/resource', icon: 'wrench' }, { key: 'link', emoji: '🧭', href: '#/link', icon: 'link' },
    { key: 'friend', emoji: '🤝', href: '#/friend', icon: 'users' }
  ] },
  { key: 'about', emoji: '👤', href: '#/about' }
]
const childActive = (n) => n.children?.some((c) => c.key === active || c.href === '#/' + active)
const drawer = ref(false)
const langOpen = ref(false)
const openSearch = () => dispatchEvent(new Event('open-search'))
</script>

<template>
  <header class="front-header">
    <div class="front-header__inner">
      <a class="logo-text" href="#/">
        <SiteLogo :size="30" />
        <span class="logo-name">{{ t('siteName') }}</span>
      </a>
      <nav class="front-header__nav">
        <template v-for="n in nav" :key="n.key">
          <a v-if="!n.children" class="nav-item" :class="{ active: active === n.key }" :href="n.href">{{ n.emoji }} {{ t(n.key) }}</a>
          <div v-else class="nav-group">
            <span class="nav-item nav-item--parent" :class="{ active: childActive(n) }">{{ n.emoji }} {{ t(n.key) }}<i class="nav-caret">▾</i></span>
            <div class="nav-dropdown">
              <a v-for="c in n.children" :key="c.key + c.href" class="nav-dropdown__item"
                 :class="{ active: active === c.key && !c.external }" :href="c.href"
                 :target="c.external ? '_blank' : undefined" :rel="c.external ? 'noopener' : undefined">
                <span class="nav-emoji">{{ c.emoji }}</span>{{ t(c.key) }}
              </a>
            </div>
          </div>
        </template>
      </nav>
      <div class="front-header__actions">
        <NavWeather />
        <button class="icon-btn" :title="t('search') + ' (Ctrl+K)'" @click="openSearch()">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg>
        </button>
        <div class="lang-select">
          <button class="lang-btn" @click="langOpen = !langOpen">🌐 <span class="lang-label">{{ lang === 'zh' ? '中文' : 'English' }}</span><i class="nav-caret">▾</i></button>
          <div v-if="langOpen" class="lang-menu">
            <button :class="{ active: lang === 'zh' }" @click="setLang('zh'); langOpen = false">中文<span v-if="lang === 'zh'">✓</span></button>
            <button :class="{ active: lang === 'en' }" @click="setLang('en'); langOpen = false">English<span v-if="lang === 'en'">✓</span></button>
          </div>
        </div>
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
      <template v-for="n in nav" :key="n.key">
        <a v-if="!n.children" class="drawer-item" :class="{ active: active === n.key }" :href="n.href" @click="drawer = false">{{ n.emoji }} {{ t(n.key) }}</a>
        <template v-else>
          <div class="drawer-group">{{ n.emoji }} {{ t(n.key) }}</div>
          <a v-for="c in n.children" :key="c.key + c.href" class="drawer-item drawer-item--child"
             :class="{ active: active === c.key && !c.external }" :href="c.href"
             :target="c.external ? '_blank' : undefined" :rel="c.external ? 'noopener' : undefined"
             @click="drawer = false">{{ c.emoji }} {{ t(c.key) }}</a>
        </template>
      </template>
    </nav>
  </header>
</template>

<style scoped>
.front-header { position: sticky; top: 12px; z-index: 100; padding: 0 var(--sp-6); }
.front-header__inner {
  max-width: 1460px; margin: 0 auto; padding: 0 var(--sp-4);
  display: flex; align-items: center; height: var(--header-h);
  background: var(--front-header-bg); backdrop-filter: blur(18px) saturate(1.5);
  -webkit-backdrop-filter: blur(18px) saturate(1.5);
  border: 1px solid rgba(138,92,246,.22); border-radius: 20px;
  box-shadow: 0 14px 36px rgba(64,52,140,.13), inset 0 1px 0 rgba(255,255,255,.55);
}
[data-theme='dark'] .front-header__inner { box-shadow: 0 14px 36px rgba(0,0,0,.42), inset 0 1px 0 rgba(255,255,255,.07); }
.logo-text { flex-shrink: 0; display: inline-flex; align-items: center; gap: 10px; font-size: 19px; font-weight: 800; white-space: nowrap;
  background: var(--brand-grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.logo-badge {
  width: 30px; height: 30px; border-radius: 8px; background: linear-gradient(135deg, #5b6cff, #8a5cf6);
  color: #fff; font-size: 16px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
}
.front-header__nav { display: flex; align-items: center; flex: 1; min-width: 0; justify-content: center; margin-left: 18px; gap: 0; }
.nav-item {
  padding: 8px 10px; border-radius: 999px; font-size: 14px; font-weight: 600; color: var(--front-text-secondary);
  transition: all 0.2s; white-space: nowrap;
}
.nav-item:hover { background: var(--front-hover-bg); color: var(--brand-primary); transform: translateY(-1px); }
.nav-item.active { color: #fff; background: var(--brand-grad); box-shadow: 0 8px 20px rgba(124,92,246,.35); }
.nav-group { position: relative; flex-shrink: 0; }
.nav-item { flex-shrink: 0; }
.nav-item--parent { display: inline-flex; align-items: center; gap: 3px; cursor: pointer; }
.nav-caret { font-style: normal; font-size: 10px; opacity: .7; transition: transform .2s; }
.nav-group:hover .nav-caret, .nav-group:focus-within .nav-caret { transform: rotate(180deg); }
.nav-dropdown {
  position: absolute; top: calc(100% + 8px); left: 50%; transform: translate(-50%, 6px);
  min-width: 150px; padding: 6px; background: var(--front-card-bg); border: 1px solid var(--front-border-light);
  border-radius: 16px; box-shadow: 0 18px 40px var(--front-shadow-color);
  opacity: 0; visibility: hidden; transition: all .18s; z-index: 110;
}
.nav-group:hover .nav-dropdown, .nav-group:focus-within .nav-dropdown { opacity: 1; visibility: visible; transform: translate(-50%, 0); }
.nav-dropdown { display: flex; flex-direction: column; gap: 6px; }
.nav-dropdown__item { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-radius: 11px; font-weight: 600; font-size: 14px; color: var(--front-text-secondary); white-space: nowrap; }
.nav-dropdown__item:hover { background: var(--front-hover-bg); color: var(--brand-primary); }
.nav-dropdown__item.active { color: var(--brand-primary); font-weight: 600; background: var(--front-hover-bg); }
.drawer-group { padding: 16px 10px 6px; font-size: 13px; font-weight: 800; color: var(--front-text-muted); letter-spacing: .06em; }
.drawer-item--child { margin-left: 14px; padding-left: 16px; border-left: 2px solid var(--front-border); border-radius: 0 10px 10px 0; }
.front-header__actions { display: flex; align-items: center; gap: 6px; margin-left: auto; flex-shrink: 0; }
.icon-btn {
  width: 38px; height: 38px; border: 1px solid transparent; background: transparent; border-radius: 12px;
  color: var(--front-text-secondary); cursor: pointer; display: inline-flex; align-items: center; justify-content: center;
  transition: all 0.2s;
}
.icon-btn:hover { background: var(--front-hover-bg); color: var(--brand-primary); border-color: rgba(138,92,246,.3); }
.lang-btn { height: 38px; border-radius: 12px; min-width: 40px; padding: 0 10px; border: 1px solid var(--front-border-light); background: transparent; border-radius: 8px; color: var(--front-text-secondary); font-size: 13px; font-weight: 600; cursor: pointer; transition: all .2s; }
.lang-btn:hover { background: var(--front-hover-bg); color: var(--brand-primary); border-color: rgba(91,108,255,.35); }
.lang-select { position: relative; }
.lang-btn { display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; flex-shrink: 0; }
.lang-menu { position: absolute; top: calc(100% + 8px); right: 0; min-width: 140px; padding: 6px; background: var(--front-card-bg); border: 1px solid var(--front-border-light); border-radius: 10px; box-shadow: 0 12px 32px var(--front-shadow-color); z-index: 120; animation: lang-pop .18s ease; }
@keyframes lang-pop { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
.lang-menu button { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 8px 12px; border: none; background: transparent; border-radius: 7px; font-size: 14px; color: var(--front-text-secondary); cursor: pointer; }
.lang-menu button:hover { background: var(--front-hover-bg); color: var(--brand-primary); }
.lang-menu button.active { color: var(--brand-primary); font-weight: 600; }
.menu-btn { display: none; }
.front-header__drawer { display: none; }
@media (max-width: 1100px) {
  .front-header__nav { display: none; }
  .menu-btn { display: inline-flex; }
  .front-header__drawer {
    display: flex; flex-direction: column; padding: 10px 14px 14px; margin-top: 8px;
    max-width: var(--container); margin-left: auto; margin-right: auto;
    background: var(--front-header-bg); backdrop-filter: blur(18px);
    border: 1px solid rgba(138,92,246,.22); border-radius: 18px;
    box-shadow: 0 18px 40px rgba(64,52,140,.16);
    max-height: calc(100dvh - 104px); overflow-y: auto; overscroll-behavior: contain;
  }
  .drawer-item { padding: 11px 10px; min-height: 44px; display: flex; align-items: center; font-size: 15px; font-weight: 600; color: var(--front-text-secondary); border-radius: 10px; }
  .drawer-item.active { color: var(--brand-primary); font-weight: 700; background: var(--front-hover-bg); }
}
@media (max-width: 768px) {
  .front-header { top: 8px; padding: 0 10px; }
  .front-header__inner { padding: 0 10px; border-radius: 16px; height: 56px; }
  .front-header__nav { display: none; }
  .menu-btn { display: inline-flex; }
  .logo-text { gap: 7px; min-width: 0; }
  .logo-name { font-size: 16px; letter-spacing: .01em; }
  .front-header__actions { gap: 2px; }
  .icon-btn { width: 40px; height: 40px; border-radius: 11px; }
  .lang-btn { height: 40px; padding: 0 8px; font-size: 12.5px; gap: 3px; }
  .front-header__drawer {
    display: flex; flex-direction: column; padding: 8px 12px 14px; margin-top: 8px;
    max-width: var(--container); margin-left: auto; margin-right: auto;
    background: var(--front-header-bg); backdrop-filter: blur(18px);
    border: 1px solid rgba(138,92,246,.22); border-radius: 18px;
    box-shadow: 0 18px 40px rgba(64,52,140,.16);
    max-height: calc(100dvh - 96px); overflow-y: auto; overscroll-behavior: contain;
  }
  .drawer-item { padding: 11px 10px; min-height: 44px; display: flex; align-items: center; font-size: 15px; font-weight: 600; color: var(--front-text-secondary); border-radius: 10px; }
  .drawer-item.active { color: var(--brand-primary); font-weight: 700; background: var(--front-hover-bg); }
}
@media (max-width: 370px) {
  .logo-name { font-size: 15px; }
  .lang-label { display: none; }
  .lang-btn { padding: 0 7px; }
  .icon-btn { width: 38px; }
}

@media (max-width: 430px) {
  .lang-label { display: none; }
  .lang-btn { height: 42px; padding: 0 9px; }
  .icon-btn { width: 42px; height: 42px; }
  .logo-text { flex: 1 1 auto; overflow: hidden; }
  .logo-name { overflow: hidden; text-overflow: ellipsis; }
  .front-header__actions { flex-shrink: 0; }
  .lang-menu button { padding: 12px; min-height: 44px; }
}
</style>
