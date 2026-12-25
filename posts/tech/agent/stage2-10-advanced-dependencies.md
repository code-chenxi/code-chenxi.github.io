---
title: "高级依赖"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 11
slug: stage2-10-advanced-dependencies
summary: "依赖进阶三板斧：带参数的依赖工厂、类依赖、yield 资源释放，外加全局/路由级挂载位置的选择。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 10-advanced-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/advanced-dependencies/（MIT">https://fastapi.tiangolo.com/zh/advanced/advanced-dependencies/（MIT</a></small>

许可）

## 本节目标

- 能用可调用类实例写带参数的依赖
- 知道 __init__ 参数由自己传、__call__ 参数由 FastAPI 解析
- 能用 max_concurrency 限制依赖的并发数
- 知道复用同一 Depends 对象才共享并发限制
- 能区分 yield 依赖 scope 三种退出时机
