<script setup>
import { site } from '../../posts.js'
import { t } from '../../i18n.js'
import SiteLogo from '../common/SiteLogo.vue'
import SocialIcon from '../common/SocialIcon.vue'
const year = new Date().getFullYear()
const cols = [
  { title: 'navArticles', links: [['archive', '#/archive'], ['category', '#/category'], ['tag', '#/tag'], ['hot', '#/hot']] },
  { title: 'navMoments', links: [['moment', '#/moment'], ['music', '#/music'], ['aiNews', '#/news'], ['message', '#/message']] },
  { title: 'navResources', links: [['resource', '#/resource'], ['link', '#/link'], ['friend', '#/friend'], ['about', '#/about']] }
]
</script>

<template>
  <footer class="front-footer">
    <div class="front-footer__inner">
      <div class="front-footer__brand">
        <a class="front-footer__logo" href="#/">
          <SiteLogo :size="36" />
          <span>{{ t('siteName') }}</span>
        </a>
        <p class="front-footer__bio">{{ t('bio') }}</p>
        <div class="front-footer__social">
          <a class="social-link social-link--github" :href="site.github" target="_blank" rel="noopener" title="GitHub"><SocialIcon type="github" /></a>
          <a class="social-link social-link--mail" :href="`mailto:${site.email}`" :title="site.email"><SocialIcon type="mail" /></a>
          <a class="social-link social-link--gitee" :href="site.gitee" target="_blank" rel="noopener" title="Gitee"><SocialIcon type="gitee" /></a>
        </div>
      </div>
      <nav v-for="c in cols" :key="c.title" class="front-footer__col">
        <h4>{{ t(c.title) }}</h4>
        <a v-for="[k, href] in c.links" :key="k" :href="href">{{ t(k) }}</a>
      </nav>
    </div>
    <div class="front-footer__bar">
      <span>© {{ year }} {{ t('authorName') }} · {{ t('footerBuilt') }}</span>
      <a href="#/">{{ t('home') }} ↑</a>
    </div>
  </footer>
</template>

<style scoped>
.front-footer {
  margin-top: var(--sp-8);
  border-top: 1px solid rgba(138,92,246,.2);
  background:
    radial-gradient(700px 260px at 12% 0%, rgba(91,108,255,.12), transparent 60%),
    radial-gradient(700px 260px at 88% 0%, rgba(255,154,98,.12), transparent 60%),
    var(--front-card-bg);
}
.front-footer__inner {
  max-width: var(--container); margin: 0 auto;
  padding: var(--sp-12) var(--sp-6) var(--sp-8);
  display: grid; grid-template-columns: 1.6fr 1fr 1fr 1fr; gap: var(--sp-8);
}
.front-footer__logo { display: inline-flex; align-items: center; gap: 12px; font-size: 20px; font-weight: 800;
  background: var(--brand-grad); -webkit-background-clip: text; background-clip: text; color: transparent; }
.front-footer__bio { margin-top: var(--sp-4); font-size: var(--fs-small); line-height: 1.8; color: var(--front-text-secondary); max-width: 320px; }
.front-footer__social { display: flex; gap: 10px; margin-top: var(--sp-5); }
.front-footer__col { display: flex; flex-direction: column; gap: 10px; }
.front-footer__col h4 { font-size: var(--fs-mini); font-weight: 800; letter-spacing: .18em; text-transform: uppercase; color: var(--front-text-muted); margin-bottom: 4px; }
.front-footer__col a { font-size: 14.5px; font-weight: 600; color: var(--front-text-secondary); transition: all .18s; width: fit-content; }
.front-footer__col a:hover { color: var(--brand-primary); transform: translateX(3px); }
.front-footer__bar {
  max-width: var(--container); margin: 0 auto; padding: var(--sp-5) var(--sp-6);
  border-top: 1px dashed var(--front-border);
  display: flex; justify-content: space-between; gap: var(--sp-4); flex-wrap: wrap;
  font-size: var(--fs-small); color: var(--front-text-muted);
}
.front-footer__bar a { font-weight: 700; color: var(--front-text-secondary); }
.front-footer__bar a:hover { color: var(--brand-primary); }
@media (max-width: 900px) {
  .front-footer__inner { grid-template-columns: 1fr 1fr; padding: var(--sp-8) var(--sp-5) var(--sp-6); }
  .front-footer__brand { grid-column: 1 / -1; }
}
@media (max-width: 640px) {
  .front-footer__inner { grid-template-columns: repeat(3, 1fr); gap: var(--sp-6) var(--sp-3); padding: var(--sp-8) var(--sp-5) var(--sp-6); }
  .front-footer__col { gap: 2px; }
  .front-footer__col a { font-size: 14px; padding: 7px 0; }
  .front-footer__bio { max-width: none; }
  .front-footer__bar { padding: var(--sp-4) var(--sp-5); flex-direction: column; gap: 6px; }
}
</style>
