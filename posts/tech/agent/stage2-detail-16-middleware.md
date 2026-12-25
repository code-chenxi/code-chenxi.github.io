---
title: "中间件进阶"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 17
slug: stage2-detail-16-middleware
summary: "中间件包住整个应用：请求进来先过它、响应出去再过它。计时、请求 id、压缩、跨域都住在这一层。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 16-middleware</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/middleware/（MIT">https://fastapi.tiangolo.com/zh/advanced/middleware/（MIT</a></small>

许可）

## 本节目标

- 能写计时中间件
- 说清洋葱顺序
- 知道流式+中间件要实测
