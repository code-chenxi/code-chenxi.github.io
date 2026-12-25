---
title: "路径操作高级配置"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 3
slug: stage2-detail-02-path-operation-advanced-configuration
summary: "装饰器参数里藏着文档与契约的控制钮：operation_id、deprecated、include_in_schema、openapi_extra，不改逻辑只改契约。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 02-path-operation-advanced-configuration</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/path-operation-advanced-configuration/（MIT">https://fastapi.tiangolo.com/zh/advanced/path-operation-advanced-configuration/（MIT</a></small>

许可）

## 本节目标

- 能给对外接口固定 operation_id
- 知道藏文档≠鉴权
- 能说 deprecated 的正确下线节奏
