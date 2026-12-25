---
title: "dataclass 支持"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 16
slug: stage2-detail-15-dataclasses
summary: "标准库 dataclass 也能当请求/响应模型：框架借 Pydantic 的适配层给它加校验，适合已有 dataclass 代码的项目渐进接入。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 15-dataclasses</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/dataclasses/（MIT">https://fastapi.tiangolo.com/zh/advanced/dataclasses/（MIT</a></small>

许可）

## 本节目标

- 能用 dataclass 收请求体
- 知道与 BaseModel 的取舍
- 可变默认值用 default_factory
