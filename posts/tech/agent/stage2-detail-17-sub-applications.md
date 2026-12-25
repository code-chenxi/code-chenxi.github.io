---
title: "子应用挂载"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 18
slug: stage2-detail-17-sub-applications
summary: "app.mount 把另一个 FastAPI（或任意 ASGI）应用挂到路径前缀下：多服务拼一个进程，文档与路由各自独立。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 17-sub-applications</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/sub-applications/（MIT">https://fastapi.tiangolo.com/zh/advanced/sub-applications/（MIT</a></small>

许可）

## 本节目标

- 能 mount 子应用并访问其文档
- 分清 Router 与 mount
- 知道中间件不共享
