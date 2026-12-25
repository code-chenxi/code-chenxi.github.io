---
title: "直接使用 Request 对象"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 15
slug: stage2-detail-14-using-request-directly
summary: "声明式参数不够用时注入 Request：原始头、原始 body、客户端地址、url_for 反查路由，全在它身上。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 14-using-request-directly</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/using-request-directly/（MIT">https://fastapi.tiangolo.com/zh/advanced/using-request-directly/（MIT</a></small>

许可）

## 本节目标

- 能用 Request 读原始 body 验签
- 会 url_for 反查
- 知道何时不该用 Request
