---
title: "响应头"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 9
slug: stage2-08-response-headers
summary: "响应头是给机器看的元信息：缓存策略、限流余量、请求 id、下载文件名，都通过 response.headers 或装饰器 headers 声明。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 08-response-headers</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-headers/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-headers/（MIT</a></small>

许可）

## 本节目标

- 能用 Response 参数给响应设置自定义头并照常返回对象
- 知道临时 Response 的头会并入最终响应且 response_model 仍过滤
- 能直接返回带 headers 的 JSONResponse
- 知道自定义头要让浏览器客户端可见需配 CORS expose_headers
