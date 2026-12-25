---
title: "额外响应定义"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 7
slug: stage2-detail-06-additional-responses
summary: "responses={404: {...}} 把错误响应的模型写进 OpenAPI，文档里不再只有成功一种结局，客户端能提前写好分支。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 06-additional-responses</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/additional-responses/（MIT">https://fastapi.tiangolo.com/zh/advanced/additional-responses/（MIT</a></small>

许可）

## 本节目标

- 能给接口声明 404/429 错误模型
- 知道声明与运行时是两件事
- 全站统一错误模型
