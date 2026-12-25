---
title: "修改响应状态码"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 10
slug: stage2-09-response-change-status-code
summary: "状态码不必写死在装饰器：注入 Response 后按运行时结果改，如新建 201、已存在 200，同一接口两种结局。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 09-response-change-status-code</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-change-status-code/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-change-status-code/（MIT</a></small>

许可）

## 本节目标

- 能用 Response 参数改状态码写出 200/201 双状态接口
- 知道改状态码后 response_model 仍过滤转换返回数据
- 知道依赖项里也能设状态码且最后设置的生效
