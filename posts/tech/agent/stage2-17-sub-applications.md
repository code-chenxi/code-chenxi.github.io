---
title: "子应用挂载"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 18
slug: stage2-17-sub-applications
summary: "app.mount 把另一个 FastAPI（或任意 ASGI）应用挂到路径前缀下：多服务拼一个进程，文档与路由各自独立。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 17-sub-applications</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/sub-applications/（MIT">https://fastapi.tiangolo.com/zh/advanced/sub-applications/（MIT</a></small>

许可）

## 本节目标

- 能用 app.mount 挂载独立子应用
- 能分别访问主应用与子应用各自的文档
- 知道子应用有独立的 OpenAPI 与文档 UI
- 知道挂载靠 root_path 处理路径前缀且可嵌套挂载
