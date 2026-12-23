<script setup>
import { site } from '../posts.js'
</script>

<template>
  <div class="about-card">
    <div class="about-head">
      <div class="about-avatar">晨</div>
      <div>
        <h2 class="about-name">{{ site.author }}</h2>
        <p class="about-sub">{{ site.job }} · {{ site.location }}</p>
      </div>
    </div>
    <div class="md-body">
      <p>你好，我是林晨曦，一名 Java 后端开发，正在往车联网和 AI 应用开发两个方向走。</p>
      <p>这个博客用来记录学习和折腾的过程：后端、物联网、Agent 应用，还有生活里的小事。</p>
      <h3>正在做的事</h3>
      <ul>
        <li>12 周 Python Agent 应用开发计划（FastAPI + 工具调用 + 流式输出）</li>
        <li>模拟车联网项目：MQTT 上报、远程控制、Agent 自然语言控车</li>
        <li>把日常折腾沉淀成能复用的东西</li>
      </ul>
      <h3>找到我</h3>
      <ul>
        <li>GitHub：<a :href="site.github" target="_blank" rel="noopener">code-chenxi</a></li>
        <li>Gitee：<a :href="site.gitee" target="_blank" rel="noopener">codechenxi</a></li>
      </ul>
      <blockquote>先把东西做出来，再慢慢把它做好。</blockquote>
    </div>
  </div>
</template>

<style scoped>
.about-card { background: var(--front-card-bg); border-radius: 12px; padding: 36px 40px; box-shadow: var(--front-shadow-sm); }
.about-head { display: flex; align-items: center; gap: 20px; margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid var(--front-border-light); }
.about-avatar {
  width: 76px; height: 76px; border-radius: 50%; flex-shrink: 0;
  background: linear-gradient(135deg, #409eff, #6366f1 60%, #8b5cf6);
  color: #fff; font-size: 30px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 16px rgba(64, 158, 255, 0.35);
}
.about-name { font-size: 24px; color: var(--front-text-title); }
.about-sub { font-size: 14px; color: var(--front-text-muted); margin-top: 6px; }
@media (max-width: 768px) { .about-card { padding: 24px 18px; } }
</style>
