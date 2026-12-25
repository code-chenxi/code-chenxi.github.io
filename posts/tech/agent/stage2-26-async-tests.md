---
title: "异步测试 ⭐"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 27
slug: stage2-26-async-tests
summary: "官方：https://fastapi.tiangolo.com/advanced/async-tests/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 26-async-tests</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/async-tests/（MIT">https://fastapi.tiangolo.com/zh/advanced/async-tests/（MIT</a></small>

许可）

## 本节目标

- 能默写 AsyncClient 加 ASGITransport 的异步测试骨架
- 会用 @pytest.mark.anyio 标记异步测试函数
- 知道异步测试里不能再用 TestClient、要 await 发请求
- 知道需要启动关闭逻辑时外层套 LifespanManager
