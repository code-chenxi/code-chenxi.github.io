---
title: "额外响应定义"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 7
slug: stage2-06-additional-responses
summary: "responses={404: {...}} 把错误响应的模型写进 OpenAPI，文档里不再只有成功一种结局，客户端能提前写好分支。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 06-additional-responses</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/additional-responses/（MIT">https://fastapi.tiangolo.com/zh/advanced/additional-responses/（MIT</a></small>

许可）

## 本节目标

- 能用 responses 给接口声明 404 等额外响应模型
- 知道声明了还要在运行时直接返回对应 Response
- 能给主响应声明额外的媒体类型
- 能用 dict 解包组合预定义响应与自定义响应
