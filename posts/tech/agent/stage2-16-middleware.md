---
title: "中间件进阶"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 17
slug: stage2-16-middleware
summary: "中间件包住整个应用：请求进来先过它、响应出去再过它。计时、请求 id、压缩、跨域都住在这一层。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 16-middleware</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/middleware/（MIT">https://fastapi.tiangolo.com/zh/advanced/middleware/（MIT</a></small>

许可）

## 本节目标

- 能用 app.add_middleware 添加任意 ASGI 中间件
- 知道中间件类作第一参数、其余参数传给中间件
- 能用 HTTPSRedirectMiddleware 强制 https/wss
- 能用 TrustedHostMiddleware 校验 Host 头防主机头攻击
- 能用 GZipMiddleware 并调 minimum_size 与 compresslevel
