---
title: "测试依赖覆盖 ⭐"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 26
slug: stage2-25-testing-dependencies
summary: "官方：https://fastapi.tiangolo.com/advanced/testing-dependencies/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 25-testing-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/testing-dependencies/（MIT">https://fastapi.tiangolo.com/zh/advanced/testing-dependencies/（MIT</a></small>

许可）

## 本节目标

- 能用 app.dependency_overrides 覆盖依赖做测试
- 知道覆盖的 key 必须是原依赖函数对象
- 能写假依赖替代真实依赖并断言响应
- 知道测试后要清理覆盖恢复原依赖
