<script setup>
import { ref } from 'vue'
import { siteConfig, visibleSocial } from '../site-config.js'
import { t, lang } from '../i18n.js'
import SocialIcon from '../components/common/SocialIcon.vue'
import AuthorAvatar from '../components/common/AuthorAvatar.vue'
import { posts, categories, tags } from '../posts.js'

const copied = ref('')
// 以下内容与 GitHub profile README（code-chenxi/code-chenxi）保持一致
const life = [
  { emoji: '🎧', zh: ['听歌', '写代码时挂着 Spotify，歌单跟着心情走'], en: ['Music', 'Spotify on while coding, playlists follow the mood'] },
  { emoji: '📖', zh: ['阅读', '《Python 编程：从入门到实践》、FastAPI 官方文档，边读边记笔记'], en: ['Reading', 'Python Crash Course and the FastAPI docs, notes as I go'] },
  { emoji: '🍵', zh: ['喝茶', '工位常备一杯茶，提神也静心'], en: ['Tea', 'A cup of tea always on the desk'] },
  { emoji: '☕', zh: ['喝咖啡', '赶进度的时候靠咖啡续命'], en: ['Coffee', 'Coffee keeps deadlines alive'] },
  { emoji: '🍳', zh: ['下厨', '配方实测入库，见做饭仓库 chenxi-kitchen'], en: ['Cooking', 'Tested recipes go into the chenxi-kitchen repo'] }
]
const doing = [
  { emoji: '🤖', zh: ['AI 应用开发', '12 周 Python Agent 计划：工具调用、流式、审批、RAG、MCP', '进行中'], en: ['AI apps', '12-week Python Agent plan: tools, streaming, approval, RAG, MCP', 'In progress'] },
  { emoji: '📚', zh: ['学习工作台', '思维导图、双份笔记、Notebook 代码区、全站索引', '已上线'], en: ['Study workbench', 'Mind maps, dual notes, notebook code area, site index', 'Live'] },
  { emoji: '🚙', zh: ['车联网模拟', '模拟 T-Box 经 MQTT 上报，Vue 3 车机界面，远程控制', '进行中'], en: ['Telematics sim', 'Simulated T-Box over MQTT, Vue 3 cockpit UI, remote control', 'In progress'] },
  { emoji: '🍳', zh: ['做饭仓库', '实测配方平铺入库，攒够 10 道发版', '进行中'], en: ['Recipe repo', 'Tested recipes, flat files; release at ten dishes', 'In progress'] }
]
const stack = [
  { zh: '语言', en: 'Languages', items: [['Java', '#ed8b00'], ['Python', '#3776ab'], ['TypeScript', '#3178c6'], ['SQL', '#336791']] },
  { zh: '后端', en: 'Backend', items: [['Spring Boot', '#6db33f'], ['FastAPI', '#009688'], ['REST API', '#009688'], ['Pydantic', '#e92063']] },
  { zh: '前端', en: 'Frontend', items: [['Vue 3', '#4fc08d'], ['Vite', '#646cff'], ['HTML5', '#e34f26'], ['CSS3', '#1572b6']] },
  { zh: '数据 / 工具与协议', en: 'Data / Tools & Protocols', items: [['MySQL', '#4479a1'], ['PostgreSQL', '#4169e1'], ['Redis', '#dc382d'], ['SQLite', '#003b57'], ['MQTT', '#660066'], ['Docker', '#2496ed'], ['Git', '#f05032'], ['GitHub Actions', '#2088ff']] }
]
const proficiency = [
  { zh: '☕ Java / Spring Boot', en: '☕ Java / Spring Boot', pct: 80, color: '#ed8b00' },
  { zh: '🐘 MySQL / PostgreSQL', en: '🐘 MySQL / PostgreSQL', pct: 70, color: '#4169e1' },
  { zh: '⚡ Redis / MQTT / Docker', en: '⚡ Redis / MQTT / Docker', pct: 60, color: '#dc382d' },
  { zh: '🖖 Vue 3 / TypeScript', en: '🖖 Vue 3 / TypeScript', pct: 50, color: '#4fc08d' },
  { zh: '🐍 Python / FastAPI 🌱 学习中', en: '🐍 Python / FastAPI 🌱 learning', pct: 50, color: '#3776ab' }
]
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
        <AuthorAvatar :size="96" :radius="26" />
        <h1 class="profile-name">{{ t('authorName') }}</h1>
        <p class="profile-title">{{ t('job') }}</p>
        <p v-if="siteConfig.location" class="profile-location">📍 {{ t('location') }}</p>
        <p class="profile-bio">{{ t('signature') }}</p>
        <div class="profile-tags">
          <span v-for="(tag, i) in t('authorTags')" :key="tag" class="tag" :class="'tag-c' + i">{{ tag }}</span>
        </div>
        <div class="profile-stats">
          <div><b>{{ posts.length }}</b><span>{{ t('posts') }}</span></div>
          <div><b>{{ categories.length }}</b><span>{{ t('categories') }}</span></div>
          <div><b>{{ tags.length }}</b><span>{{ t('tags') }}</span></div>
          <div><b>{{ posts.reduce((n, p) => n + p.words, 0).toLocaleString() }}</b><span>{{ t('words') }}</span></div>
        </div>
        <div class="profile-social">
          <a href="https://github.com/code-chenxi" target="_blank" rel="noopener" class="social-btn github"><SocialIcon type="github" /> GitHub</a>
          <a href="https://gitee.com/codechenxi" target="_blank" rel="noopener" class="social-btn gitee"><SocialIcon type="gitee" /> Gitee</a>
          <a href="mailto:codechenxi@126.com" class="social-btn mail"><SocialIcon type="email" /> codechenxi@126.com</a>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header"><h2 class="section-title">{{ t('aboutMe') }}</h2></div>
      <div class="section-content" v-html="lang === 'en' ? siteConfig.aboutHtmlEn : siteConfig.aboutHtml"></div>
    </div>


    <div class="section-card">
      <div class="section-header"><h2 class="section-title">{{ lang === 'en' ? 'Life' : '生活' }}</h2></div>
      <div class="life-grid">
        <div v-for="i in life" :key="i.emoji" class="life-item">
          <span class="life-item__emoji">{{ i.emoji }}</span>
          <div><div class="life-item__name">{{ lang === 'en' ? i.en[0] : i.zh[0] }}</div>
          <div class="life-item__desc">{{ lang === 'en' ? i.en[1] : i.zh[1] }}</div></div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header"><h2 class="section-title">{{ lang === 'en' ? 'Currently' : '当前在做' }}</h2></div>
      <div class="doing-list">
        <div v-for="i in doing" :key="i.emoji" class="doing-item">
          <span class="doing-item__emoji">{{ i.emoji }}</span>
          <div class="doing-item__main">
            <div class="doing-item__name">{{ lang === 'en' ? i.en[0] : i.zh[0] }}</div>
            <div class="doing-item__desc">{{ lang === 'en' ? i.en[1] : i.zh[1] }}</div>
          </div>
          <span class="doing-item__status" :class="i.zh[2] === '已上线' ? 'live' : 'doing'"><i></i>{{ lang === 'en' ? i.en[2] : i.zh[2] }}</span>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header"><h2 class="section-title">{{ t('myStack') }}</h2></div>
      <div class="section-content">
        <div v-for="g in stack" :key="g.zh" class="skill-group">
          <div class="skill-group__title">{{ lang === 'en' ? g.en : g.zh }}</div>
          <div class="skill-list">
            <span v-for="i in g.items" :key="i[0]" class="stack-chip" :style="{ background: i[1] }">{{ i[0] }}</span>
          </div>
        </div>
        <div class="prof-title">{{ lang === 'en' ? 'Proficiency (self-rated)' : '熟练度（自评）' }}</div>
        <div v-for="p in proficiency" :key="p.zh" class="prof-row">
          <span class="prof-row__name">{{ lang === 'en' ? p.en : p.zh }}</span>
          <span class="prof-bar"><i :style="{ width: p.pct + '%', background: p.color }"></i></span>
          <span class="prof-row__pct">{{ p.pct }}%</span>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="section-header"><h2 class="section-title">{{ lang === 'en' ? 'GitHub Contributions' : '贡献热力图' }}</h2></div>
      <a class="heatmap" href="https://github.com/code-chenxi" target="_blank" rel="noopener">
        <img src="https://ghchart.rshah.org/5b6cff/code-chenxi" alt="code-chenxi GitHub contribution chart" loading="lazy" />
      </a>
    </div>

    <div class="section-card">
      <div class="section-header"><h2 class="section-title">{{ t('siteStack') }}</h2></div>
      <div class="section-content">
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

  </div>
</template>

<style scoped>
.profile-banner { position: relative; background: var(--front-card-bg); border-radius: 12px; overflow: hidden; box-shadow: var(--front-shadow-sm); margin-bottom: 20px; }
.profile-banner__bg { height: 190px; position: relative; overflow: hidden; background: linear-gradient(180deg, rgba(10,16,38,.05), rgba(10,16,38,.38)), url('/cover-bg.jpg') center 62%/cover no-repeat; }
.profile-banner__bg::before, .profile-banner__bg::after { content: ''; position: absolute; border-radius: 50%; background: rgba(255,255,255,.16); }
.profile-banner__bg::before { width: 340px; height: 340px; right: -90px; top: -170px; }
.profile-banner__bg::after { width: 200px; height: 200px; left: 6%; top: 60px; background: rgba(255,255,255,.1); }
@keyframes banner-flow { 0%,100% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } }
.profile-stats { display: flex; justify-content: center; gap: 44px; margin: 22px 0 6px; flex-wrap: wrap; }
.profile-stats div { display: flex; flex-direction: column; gap: 2px; }
.profile-stats b { font-size: 21px; color: var(--front-text-title); }
.profile-stats span { font-size: 12px; color: var(--front-text-muted); }
.profile-social { display: flex; justify-content: center; gap: 10px; margin-top: 18px; flex-wrap: wrap; }
.social-btn { display: inline-flex; align-items: center; gap: 7px; font-size: 13px; font-weight: 600; padding: 8px 18px; border-radius: 22px; color: #fff; transition: all .2s; }
.social-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(15,23,42,.2); }
.social-btn.github { background: #24292e; }
.social-btn.gitee { background: #c71d23; }
.social-btn.mail { background: linear-gradient(90deg,#5b6cff,#8a5cf6); }
.profile-tags .tag.tag-c0 { background: rgba(91,108,255,.13); color: #5b6cff; }
.profile-tags .tag.tag-c1 { background: rgba(16,185,129,.13); color: #059669; }
.profile-tags .tag.tag-c2 { background: rgba(245,158,11,.15); color: #d97706; }
.profile-banner__content { padding: 0 32px 32px; text-align: center; }
.profile-avatar {
  width: 100px; height: 100px; margin: -50px auto 0; border-radius: 50%;
  border: 4px solid var(--front-card-bg); box-shadow: 0 4px 12px var(--front-shadow-color);
  background: linear-gradient(135deg, #5b6cff, #8a5cf6 60%, #8b5cf6);
  color: #fff; font-size: 40px; font-weight: 700; display: flex; align-items: center; justify-content: center;
}
.profile-name { font-size: 26px; font-weight: 700; color: var(--front-text-title); margin: 12px 0 4px; }
.profile-title { font-size: 14px; color: var(--brand-primary); font-weight: 500; }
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
.section-content :deep(b), .section-content :deep(strong) { color: var(--brand-primary); font-weight: 600; }
.section-content :deep(a) { color: var(--brand-primary); }
.section-content :deep(a:hover) { text-decoration: underline; }
.skill-group { margin-bottom: 18px; }
.skill-group:last-child { margin-bottom: 0; }
.skill-group__title { font-size: 14px; font-weight: 600; color: var(--front-text-title); margin-bottom: 10px; }
.skill-list { display: flex; flex-wrap: wrap; gap: 8px; }
.skill-item { padding: 5px 12px; font-size: 13px; font-weight: 500; border-radius: 6px; transition: transform .2s; }
.skill-item:hover { transform: translateY(-2px); }
.skill-item--blue { background: rgba(91,108,255,.1); color: #5b6cff; }
.skill-item--green { background: rgba(103,194,58,.12); color: #5da93a; }
.skill-item--orange { background: rgba(230,162,60,.12); color: #d98e1f; }
.skill-item--purple { background: rgba(144,147,199,.14); color: #7c80b8; }
.skill-item--pink { background: rgba(255,105,180,.1); color: #f0529e; }
.life-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; }
.life-item { grid-column: span 2; }
.life-item:nth-child(4), .life-item:nth-child(5) { grid-column: span 3; }
.life-item { display: flex; flex-direction: column; gap: 10px; padding: 20px; background: var(--front-soft-bg);
  border: 1px solid var(--front-border-light); border-radius: 18px; transition: all .2s ease; }
.life-item:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(15,23,42,.12); }
.life-item__emoji { font-size: 26px; line-height: 1; width: 50px; height: 50px; display: flex; align-items: center; justify-content: center; background: var(--front-card-bg); border-radius: 15px; box-shadow: var(--front-shadow-sm); }
.life-item__name { font-weight: 800; color: var(--front-text-title); font-size: 16px; }
.life-item__desc { font-size: 13px; color: var(--front-text-muted); margin-top: 2px; line-height: 1.6; }
.doing-list { display: flex; flex-direction: column; }
.doing-item { display: flex; align-items: center; gap: 14px; padding: 13px 4px; border-bottom: 1px solid var(--front-border-light); }
.doing-item:last-child { border-bottom: none; }
.doing-item__emoji { font-size: 22px; }
.doing-item__main { flex: 1; min-width: 0; }
.doing-item__name { font-weight: 600; color: var(--front-text-title); font-size: 14px; }
.doing-item__desc { font-size: 13px; color: var(--front-text-muted); margin-top: 1px; }
.doing-item__status { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 600; padding: 4px 12px; border-radius: 20px; white-space: nowrap; }
.doing-item__status i { width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
.doing-item__status.doing { color: #d97706; background: rgba(245,158,11,.14); }
.doing-item__status.doing i { animation: status-pulse 1.4s ease-in-out infinite; }
.doing-item__status.live { color: #059669; background: rgba(16,185,129,.14); }
@keyframes status-pulse { 0%,100% { opacity: 1; transform: scale(1); } 50% { opacity: .45; transform: scale(.75); } }
.stack-chip { padding: 5px 12px; font-size: 13px; font-weight: 600; color: #fff; border-radius: 6px; letter-spacing: .02em; transition: transform .2s, box-shadow .2s; }
.stack-chip:hover { transform: translateY(-2px); box-shadow: 0 6px 14px var(--front-shadow-color); }
.prof-title { font-size: 14px; font-weight: 600; color: var(--front-text-title); margin: 22px 0 12px; }
.prof-row { display: flex; align-items: center; gap: 14px; padding: 7px 0; }
.prof-row__name { width: 220px; flex-shrink: 0; font-size: 13.5px; color: var(--front-text-secondary); }
.prof-bar { flex: 1; height: 8px; border-radius: 20px; background: var(--front-soft-bg); overflow: hidden; }
.prof-bar i { display: block; height: 100%; border-radius: 20px; }
.prof-row__pct { width: 42px; text-align: right; font-size: 13px; font-weight: 600; color: var(--front-text-title); }
.heatmap { display: block; background: var(--front-soft-bg); border: 1px solid var(--front-border-light); border-radius: 14px; padding: 16px; overflow-x: auto; }
[data-theme='dark'] .heatmap img { filter: invert(.92) hue-rotate(180deg); }
.heatmap img { display: block; width: 100%; min-width: 560px; }
.profile-banner__content .author-avatar { margin: -48px auto 0; border: 4px solid var(--front-card-bg); box-shadow: 0 4px 12px var(--front-shadow-color); position: relative; }
@media (max-width: 640px) {
  .life-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .life-item, .life-item:nth-child(4), .life-item:nth-child(5) { grid-column: span 1; }
  .life-item:last-child { grid-column: span 2; }
  .life-item { padding: 16px; gap: 8px; }
  .life-item__emoji { width: 44px; height: 44px; font-size: 23px; border-radius: 13px; }
  .life-item__desc { font-size: 12.5px; }
  .prof-row { gap: 10px; }
  .prof-row__name { width: 118px; font-size: 12.5px; }
  .doing-item { gap: 11px; }
  .heatmap { padding: 12px; }
}
.info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 24px; }
.info-item { position: relative; padding: 18px; background: var(--front-soft-bg); border: 1px solid var(--front-border-light); border-radius: 16px; overflow: hidden; transition: all .2s ease; }
.info-item::before { content: ''; position: absolute; inset: 0 auto 0 0; width: 4px; background: linear-gradient(180deg, #5b6cff, #a855f7); }
.info-item:hover { transform: translateY(-3px); box-shadow: 0 14px 30px rgba(15,23,42,.12); }
.info-item__label { font-size: 12px; font-weight: 800; letter-spacing: .08em; color: var(--brand-primary); margin-bottom: 7px; }
.info-item__value { font-size: 15px; font-weight: 800; line-height: 1.55; color: var(--front-text-title); }
.module-list__title { font-size: 14px; font-weight: 600; color: var(--front-text-title); margin-bottom: 10px; }
.module-list__grid { display: flex; flex-wrap: wrap; gap: 9px; }
.module-item { padding: 8px 16px; background: var(--front-hover-bg); border: 1px solid var(--front-border-light); border-radius: 999px; font-size: 13.5px; font-weight: 700; color: var(--front-text-body); transition: all .2s; }
.module-item:hover { color: #fff; background: linear-gradient(135deg, #5b6cff, #8a5cf6); transform: translateY(-2px); }
.contact-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.contact-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; background: var(--front-soft-bg); border-radius: 10px; color: var(--front-text-secondary); font-size: 14px; font-weight: 500; transition: all .2s; cursor: pointer; overflow: hidden; }
.contact-item:hover { background: var(--front-hover-bg); transform: translateY(-2px); box-shadow: var(--front-shadow-sm); }
.contact-item__name { flex-shrink: 0; color: var(--front-text-title); }
.contact-item__sub { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; font-weight: 400; color: var(--front-text-faint); }
@media (max-width: 768px) {
  .section-card { padding: 20px 16px; }
  .info-grid { grid-template-columns: 1fr; }
  .contact-grid { grid-template-columns: 1fr; }
  .skill-item, .stack-chip { padding: 7px 12px; }
  .profile-banner__content { padding: 0 16px 24px; }
}
</style>
