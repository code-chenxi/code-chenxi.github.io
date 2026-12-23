<script setup>
import { ref } from 'vue'
import { siteConfig, visibleSocial } from '../site-config.js'
import { t, lang } from '../i18n.js'
import SocialIcon from '../components/SocialIcon.vue'
import SiteLogo from '../components/SiteLogo.vue'
import Icon from '../components/Icon.vue'

const copied = ref('')
async function copyText(text) {
  try { await navigator.clipboard.writeText(text) } catch (e) {
    const ta = document.createElement('textarea')
    ta.value = text; document.body.appendChild(ta); ta.select()
    document.execCommand('copy'); document.body.removeChild(ta)
  }
  copied.value = text
  setTimeout(() => (copied.value = ''), 1600)
}
function contactHref(s) {
  if (s.type === 'email') return `mailto:${s.value}`
  if (s.type === 'qq') return `tencent://message/?uin=${s.value}`
  return s.value.startsWith('http') ? s.value : null
}
</script>

<template>
  <div class="front-about">
    <!-- 个人简介 Banner（原版 profile-banner） -->
    <div class="profile-banner">
      <div class="profile-banner__bg"></div>
      <div class="profile-banner__content">
        <SiteLogo :size="96" :radius="26" />
        <h1 class="profile-name">{{ t('authorName') }}</h1>
        <p class="profile-title">{{ t('job') }}</p>
        <p v-if="siteConfig.location" class="profile-location"><Icon name="pin" :size="14" /> {{ t('location') }}</p>
        <p class="profile-bio">{{ t('signature') }}</p>
        <div class="profile-tags">
          <span v-for="tag in t('authorTags')" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header"><span class="section-icon"><Icon name="user" :size="20" /></span><h2 class="section-title">{{ t('aboutMe') }}</h2></div>
      <div class="section-content" v-html="lang === 'en' ? siteConfig.aboutHtmlEn : siteConfig.aboutHtml"></div>
    </div>

    <div class="section-card">
      <div class="section-header"><span class="section-icon"><Icon name="wrench" :size="20" /></span><h2 class="section-title">{{ t('myStack') }}</h2></div>
      <div class="section-content">
        <div v-for="g in siteConfig.skillGroups" :key="g.title" class="skill-group">
          <div class="skill-group__title">{{ lang === 'en' ? g.titleEn : g.title }}</div>
          <div class="skill-list">
            <span v-for="i in g.items" :key="i.name" class="skill-item" :class="`skill-item--${i.color}`">{{ i.name }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header"><span class="section-icon"><Icon name="file" :size="20" /></span><h2 class="section-title">{{ t('siteStack') }}</h2></div>
      <div class="section-content">
        <div class="site-intro" v-html="lang === 'en' ? siteConfig.siteIntroHtmlEn : siteConfig.siteIntroHtml"></div>
        <div class="info-grid">
          <div v-for="i in siteConfig.siteInfo" :key="i.label" class="info-item">
            <div class="info-item__label">{{ lang === 'en' ? i.labelEn : i.label }}</div>
            <div class="info-item__value">{{ i.value }}</div>
          </div>
        </div>
        <div class="module-list__title">{{ t('modules') }}</div>
        <div class="module-list__grid">
          <div v-for="m in (lang === 'en' ? siteConfig.siteModulesEn : siteConfig.siteModules)" :key="m" class="module-item">{{ m }}</div>
        </div>
      </div>
    </div>

    <div v-if="visibleSocial.length" class="section-card">
      <div class="section-header"><span class="section-icon"><Icon name="mail" :size="20" /></span><h2 class="section-title">{{ t('contactMe') }}</h2></div>
      <div class="contact-grid">
        <template v-for="s in visibleSocial" :key="s.type">
          <a v-if="contactHref(s)" class="contact-item" :href="contactHref(s)" target="_blank" rel="noopener">
            <span class="social-link" :class="`social-link--${s.type}`"><SocialIcon :type="s.type" /></span>
            <span class="contact-item__name">{{ lang === 'en' && s.nameEn ? s.nameEn : s.name }}</span>
            <span class="contact-item__sub">{{ s.sub }}</span>
          </a>
          <div v-else class="contact-item" :title="t('copy')" @click="copyText(s.value)">
            <span class="social-link" :class="`social-link--${s.type}`"><SocialIcon :type="s.type" /></span>
            <span class="contact-item__name">{{ lang === 'en' && s.nameEn ? s.nameEn : s.name }}</span>
            <span class="contact-item__sub">{{ copied === s.value ? t('copied') : s.sub }}</span>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.profile-banner { position: relative; background: var(--front-card-bg); border-radius: 12px; overflow: hidden; box-shadow: var(--front-shadow-sm); margin-bottom: 20px; }
.profile-banner__bg { height: 140px; background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%); }
.profile-banner__content { padding: 0 32px 32px; text-align: center; }
.profile-avatar {
  width: 100px; height: 100px; margin: -50px auto 0; border-radius: 50%;
  border: 4px solid var(--front-card-bg); box-shadow: 0 4px 12px var(--front-shadow-color);
  background: linear-gradient(135deg, #409eff, #6366f1 60%, #8b5cf6);
  color: #fff; font-size: 40px; font-weight: 700; display: flex; align-items: center; justify-content: center;
}
.profile-name { font-size: 26px; font-weight: 700; color: var(--front-text-title); margin: 12px 0 4px; }
.profile-title { font-size: 14px; color: var(--el-color-primary); font-weight: 500; }
.profile-location { font-size: 13px; color: var(--front-text-muted); margin-top: 8px; }
.profile-bio { font-size: 14px; color: var(--front-text-muted); margin: 10px 0 16px; line-height: 1.6; }
.profile-tags { display: flex; justify-content: center; flex-wrap: wrap; gap: 8px; }
.profile-tags .tag { padding: 4px 12px; background: var(--front-hover-bg); color: var(--front-text-secondary); border-radius: 14px; font-size: 13px; }
.section-card { background: var(--front-card-bg); border-radius: 12px; padding: 24px 28px; margin-bottom: 20px; box-shadow: var(--front-shadow-sm); }
.section-header { display: flex; align-items: center; gap: 8px; padding-bottom: 16px; border-bottom: 1px solid var(--front-border-light); margin-bottom: 16px; }
.section-icon { font-size: 18px; }
.section-title { font-size: 18px; font-weight: 600; color: var(--front-text-title); }
.section-content { font-size: 14px; color: var(--front-text-secondary); line-height: 1.8; }
.section-content :deep(p) { margin: 0 0 12px; }
.section-content :deep(p:last-child) { margin-bottom: 0; }
.section-content :deep(b), .section-content :deep(strong) { color: var(--el-color-primary); font-weight: 600; }
.section-content :deep(a) { color: var(--el-color-primary); }
.section-content :deep(a:hover) { text-decoration: underline; }
.skill-group { margin-bottom: 18px; }
.skill-group:last-child { margin-bottom: 0; }
.skill-group__title { font-size: 14px; font-weight: 600; color: var(--front-text-title); margin-bottom: 10px; }
.skill-list { display: flex; flex-wrap: wrap; gap: 8px; }
.skill-item { padding: 5px 12px; font-size: 13px; font-weight: 500; border-radius: 6px; transition: transform .2s; }
.skill-item:hover { transform: translateY(-2px); }
.skill-item--blue { background: rgba(64,158,255,.1); color: #409eff; }
.skill-item--green { background: rgba(103,194,58,.12); color: #5da93a; }
.skill-item--orange { background: rgba(230,162,60,.12); color: #d98e1f; }
.skill-item--purple { background: rgba(144,147,199,.14); color: #7c80b8; }
.skill-item--pink { background: rgba(255,105,180,.1); color: #f0529e; }
.site-intro { margin-bottom: 20px; padding: 12px 16px; background: var(--front-tint-blue); border-radius: 8px; font-size: 14px; }
.info-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; margin-bottom: 24px; }
.info-item { padding: 12px 16px; background: var(--front-soft-bg); border-radius: 8px; border-left: 3px solid var(--el-color-primary); }
.info-item__label { font-size: 12px; color: var(--front-text-faint); margin-bottom: 4px; }
.info-item__value { font-size: 14px; font-weight: 600; color: var(--front-text-title); }
.module-list__title { font-size: 14px; font-weight: 600; color: var(--front-text-title); margin-bottom: 10px; }
.module-list__grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.module-item { padding: 10px 14px; background: var(--front-soft-bg); border-radius: 6px; font-size: 13px; color: var(--front-text-secondary); transition: all .2s; }
.module-item:hover { background: var(--front-hover-bg); color: var(--el-color-primary); transform: translateX(4px); }
.contact-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.contact-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--front-soft-bg); border-radius: 10px; color: var(--front-text-secondary); font-size: 14px; font-weight: 500; transition: all .2s; cursor: pointer; overflow: hidden; }
.contact-item:hover { background: var(--front-hover-bg); transform: translateY(-2px); box-shadow: var(--front-shadow-sm); }
.contact-item__name { flex-shrink: 0; color: var(--front-text-title); }
.contact-item__sub { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 400; color: var(--front-text-faint); }
@media (max-width: 768px) {
  .section-card { padding: 20px 16px; }
  .info-grid, .module-list__grid, .contact-grid { grid-template-columns: 1fr; }
  .profile-banner__content { padding: 0 16px 24px; }
}
</style>
