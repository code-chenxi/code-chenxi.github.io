---
title: "直接返回响应"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 5
slug: stage2-04-response-directly
summary: "return 一个 Response 对象就是接管：框架不再做 response_model 过滤与序列化，内容、状态码、响应头全归你。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 04-response-directly</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-directly/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-directly/（MIT</a></small>

许可）

## 本节目标

- 能说清直接返回 Response 后框架不再做转换与校验
- 会用 jsonable_encoder 先把数据转成 JSON 兼容类型
- 能直接返回自定义 media_type 的 Response（如 XML）
- 知道响应模型序列化性能优于直接返回 JSONResponse
