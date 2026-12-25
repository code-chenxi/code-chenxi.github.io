---
title: "生命周期事件 lifespan ⭐"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 22
slug: stage2-21-lifespan
summary: "官方：https://fastapi.tiangolo.com/advanced/lifespan/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 21-lifespan</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/lifespan/（MIT">https://fastapi.tiangolo.com/zh/advanced/lifespan/（MIT</a></small>

许可）

## 本节目标

- 能用 Depends(scope="lifespan") 在启动时创建共享资源
- 知道 yield 前是启动、yield 后是关闭清理
- 能把资源经依赖注入路径操作并在请求间共享
- 能用 FastAPI(lifespan=...) 传生命周期上下文管理器
- 知道 on_event 启动关闭事件已弃用
