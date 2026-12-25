---
title: "直接返回响应"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 5
slug: stage2-detail-04-response-directly
summary: "return 一个 Response 对象就是接管：框架不再做 response_model 过滤与序列化，内容、状态码、响应头全归你。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 04-response-directly</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-directly/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-directly/（MIT</a></small>

许可）

## 本节目标

- 能说清接管后框架不再做什么
- 会手动挑字段防泄露
- 知道何时该接管何时默认
