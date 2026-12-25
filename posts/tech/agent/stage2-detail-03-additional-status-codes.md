---
title: "额外状态码"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 4
slug: stage2-detail-03-additional-status-codes
summary: "默认 200 不是唯一答案：创建 201、无内容 204、已接受 202，用 status_code 参数声明，用 Response 返回无体响应。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 03-additional-status-codes</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/additional-status-codes/（MIT">https://fastapi.tiangolo.com/zh/advanced/additional-status-codes/（MIT</a></small>

许可）

## 本节目标

- 能为增删异步三场景选对状态码
- 知道 204 不能带 body
- 会用 status 常量
