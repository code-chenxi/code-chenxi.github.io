---
title: "测试 lifespan"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 25
slug: stage2-detail-24-testing-lifespan
summary: "官方：https://fastapi.tiangolo.com/advanced/testing-lifespan/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 24-testing-lifespan</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/testing-lifespan/（MIT">https://fastapi.tiangolo.com/zh/advanced/testing-lifespan/（MIT</a></small>

许可）

## 本节目标

- 能解释 with 与裸用 TestClient 的区别
- 能写启动可用、关闭释放、启动失败三类断言
- 知道异步测试里 lifespan 要手动触发
