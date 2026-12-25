# 林晨曦的部落阁

个人静态博客，线上地址：[code-chenxi.github.io](https://code-chenxi.github.io/)。
无后端、无数据库，推到 GitHub 后由 Actions 自动构建部署到 GitHub Pages，
并每小时定时重新部署刷新构建时抓取的数据（微博热搜、歌单、AI 简报、说说）。

## 现状一览

- **文章 149 篇**（agent-starter 学习文档导入），固定 **7 个分类**：
  Python基础、FastAPI开发、Agent进阶、RAG与评估、部署工程化、参考资料、学习路线；
  标签自由打具体技术词，不与分类重名（约定见 `docs/WORKFLOW.md`）
- **音乐馆**：独立全屏页，安知鱼主题风格（深色、封面模糊背景、左歌单右大歌词），
  621 首（4 榜单 + 14 位歌手），整首播放、同步歌词、沉浸式模式（旋转唱片 + 歌词）
- **评论 giscus 三处**：说说、留言、文章详情，托管在 GitHub Discussions，
  分类区分：🟣 Moments（说说）、🟠 Guestbook（留言）、🔵 Posts（文章评论），
  另有 🔴 Announcements、🟢 Q&A
- **说说 Discussions 托管**：一条说说一个 Moments 分类帖子，构建时拉取渲染
- **AI 简报**：国内/国际两级筛选，量子位、雷锋网、钛媒体、InfoQ中文、IT之家等国内源
  + OpenAI、Google AI、Hacker News、arXiv、X 官方账号，构建时抓取
- **热门**：微博热搜，构建时抓官方源
- **字体**：英文数字 JetBrains Mono，中文 Maple Mono CN，全站等宽
- 深色模式、中英切换、移动端适配、封面页（仅整页刷新落首页显示）、
  全站搜索（Ctrl+K）、天气/IP 导航胶囊、文章大纲、代码高亮、KaTeX 公式

## 技术栈

- Vite + Vue 3（无 UI 库，手写 CSS，「日出」设计系统：靛蓝 → 紫 → 琥珀渐变）
- marked + highlight.js + KaTeX 渲染文章，构建时打包 `posts/` 全部文章
- hash 路由，静态托管刷新不 404
- 构建时数据管线：`scripts/fetch-*.mjs` 抓外部数据生成 `public/*.json`
  （hot / music / news / moments），前端运行时 fetch 同源 JSON

## 目录结构

```text
posts/            文章 Markdown（按分类分目录，slug 不变）
src/
  views/          页面（首页/文章/归档/音乐馆/简报/静态页等）
  components/
    layout/       页头、页脚、侧栏、天气胶囊
    post/         文章卡
    common/       封面、搜索、玫瑰图、giscus 评论、分页等
  posts.js        文章加载与渲染
  moments.js      说说加载（Discussions 构建时数据 + 本地兜底）
  extra-data.js   说说本地兜底、资源、网址导航等静态数据
  i18n.js         中英文案
scripts/          构建时抓取脚本（fetch-hot/music/news/moments）
docs/             WORKFLOW.md 协作规范、STRUCTURE.md、ITERATION-LOG.md
```

## 发新文章

在 `posts/` 对应分类目录下新建 `.md`，frontmatter 示例：

```markdown
---
title: 文章标题
date: 2026-12-24
category: FastAPI开发
tags: [FastAPI, Python]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
summary: 一句话摘要，不写会自动截取正文开头
---

正文从这里开始，支持 Markdown、代码高亮、KaTeX 公式、表格、图片。
```

- `category` 只能取固定 7 分类之一；`tags` 自由，不与分类重名
- `column` / `series` 可选，决定专栏与系列聚合
- 写完按 [docs/WORKFLOW.md](docs/WORKFLOW.md) 走 Issue + PR 先合并到 `dev`，大阶段再合 `main` 发布

## 发说说

说说托管在 GitHub Discussions，不用改代码：

1. 打开仓库 Discussions，在 **🟣 Moments** 分类新建帖子
2. 标题写 `moment-<时间数字>`（如 `moment-20261224103000`），
   它同时是该条说说 giscus 评论的 term
3. 正文写说说内容，末尾加 meta 注释（时间、地点、图片、英文可选）：

   ```html
   <!-- moment-meta {"datetime":"2026-12-24 10:30:00","location":"上海","images":["/cover-bg.jpg"]} -->
   ```

4. 每小时定时部署自动同步上站（也可手动触发 Actions 立即刷新）

留言与文章评论同理在 Discussions 的 Guestbook / Posts 分类查看与管理，
有人评论会走 GitHub 通知。

## 本地开发

```bash
npm install
npm run dev     # 本地预览
npm run build   # 构建到 dist/
```

## 协作规范

全部任务走 Issue + PR：日常 PR 先合 `dev`，大阶段结束再把 `dev` 合进 `main` 发布（`main` 已开启分支保护，必须走 PR、禁强推与删除），commit 多行
（英文标题 + `-` 改动列表 + `验证：` 真实结果），见
[docs/WORKFLOW.md](docs/WORKFLOW.md)。
