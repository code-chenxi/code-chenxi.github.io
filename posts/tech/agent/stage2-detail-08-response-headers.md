---
title: "响应头"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 9
slug: stage2-detail-08-response-headers
summary: "响应头是给机器看的元信息：缓存策略、限流余量、请求 id、下载文件名，都通过 response.headers 或装饰器 headers 声明。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 08-response-headers</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-headers/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-headers/（MIT</a></small>

许可）

## 本节目标

- 能给响应加请求 id 与限流头
- 知道下载头怎么写
- 区分声明与赋值
