---
title: "模板引擎"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 20
slug: stage2-detail-19-templates
summary: "服务端渲染 HTML 用 Jinja2Templates：接口准备数据、模板负责长相，适合管理页、邮件、简单站点，不替代前端框架。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 19-templates</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/templates/（MIT">https://fastapi.tiangolo.com/zh/advanced/templates/（MIT</a></small>

许可）

## 本节目标

- 能渲染带变量与循环的模板
- 知道自动转义与 |safe 风险
- 会用 extends 继承骨架
