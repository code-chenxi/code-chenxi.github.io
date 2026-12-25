---
title: "测试 lifespan"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 25
slug: stage2-24-testing-lifespan
summary: "官方：https://fastapi.tiangolo.com/advanced/testing-lifespan/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 24-testing-lifespan</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/testing-lifespan/（MIT">https://fastapi.tiangolo.com/zh/advanced/testing-lifespan/（MIT</a></small>

许可）

## 本节目标

- 知道要用 with TestClient(app) 触发启动与清理逻辑
- 能覆盖共享的生命周期依赖做离线测试
- 知道覆盖要在进入 with 之前设置、finally 里移除
- 知道 FastAPI(lifespan=...) 的应用也用同样的 with 模式
