# 项目结构

```
├── posts/               文章 Markdown（frontmatter 支持 slug 自定义链接）
│   ├── tech/            技术类
│   ├── life/            生活类
│   ├── vehicle/         车联网类
│   └── _templates/      文章模板
├── public/              静态资源（favicon、头像、封面图、站点图标、favicons/）
├── scripts/             构建时数据抓取（fetch-hot / fetch-music / fetch-news）
├── src/
│   ├── api/             运行时外部接口封装
│   ├── assets/          打包型静态资源
│   ├── components/
│   │   ├── layout/      顶栏、页脚、侧栏、导航天气
│   │   ├── post/        文章卡片
│   │   └── common/      图标、头像、封面、搜索、玫瑰图、社交图标
│   ├── router/          路由（当前在 App.vue，预留抽离）
│   ├── utils/           工具函数
│   ├── views/           页面（首页、文章、归档、分类/标签、关于、听歌、AI 简报…）
│   ├── posts.js         文章解析与聚合
│   ├── extra-data.js    说说/项目/网址导航等静态数据
│   ├── site-config.js   站点配置
│   └── i18n.js          中英双语
└── .github/workflows/   GitHub Pages 部署（推送 + 每小时定时刷新数据）
```

文章链接：`#/post/<slug>`，slug 默认取文件名，可在 frontmatter 里用 `slug:` 自定义。
