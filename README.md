# 林晨曦的部落阁

个人静态博客，托管在 [code-chenxi.github.io](https://code-chenxi.github.io/)。
界面抽自自建博客（RuoYi-Vue-Plus）的前台 UI，文章是 Markdown 文件，
推到 GitHub 后由 Actions 自动构建部署到 GitHub Pages。

## 技术栈

- Vite + Vue 3（无 UI 库，样式手写复刻原前台设计）
- marked 渲染 Markdown，构建时打包 `posts/` 下全部文章
- hash 路由，静态托管刷新不 404
- 深色模式、移动端适配

## 发新文章

在 `posts/` 下新建一个 `.md` 文件，文件名就是文章 slug（URL 里
`#/post/<文件名>`），格式：

```markdown
---
title: 文章标题
date: 2026-12-23
category: 技术
tags: [FastAPI, Python]
summary: 一句话摘要，不写会自动截取正文开头
cover: https://example.com/cover.png
top: true
---

正文从这里开始，支持标准 Markdown：标题、列表、表格、代码块、引用、图片。
```

字段说明：

- `title` / `date` / `category`：必填，日期格式 `YYYY-MM-DD`
- `tags`：可选，方括号逗号分隔
- `summary`：可选，不写自动截取
- `cover`：可选封面图 URL，不写用渐变色块占位
- `top: true`：可选，置顶

写完按 [docs/WORKFLOW.md](docs/WORKFLOW.md) 走 Issue + PR 合并到
`main`，Actions 自动部署，约一分钟后线上可见。

## 本地开发

```bash
npm install
npm run dev     # 本地预览
npm run build   # 构建到 dist/
```

## 协作规范

全部任务走 Issue + PR，见 [docs/WORKFLOW.md](docs/WORKFLOW.md)。
