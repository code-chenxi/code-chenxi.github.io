---
title: "安全进阶"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 12
slug: stage2-detail-11-security
summary: "安全方案本质是特殊依赖：APIKey、HTTPBearer、OAuth2 各声明一种凭证长相，框架负责从请求里取、文档里展示。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 11-security</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/security/（MIT">https://fastapi.tiangolo.com/zh/advanced/security/（MIT</a></small>

许可）

## 本节目标

- 能用 APIKeyHeader 保护接口
- 分清取凭证与验凭证
- 知道可选鉴权怎么写
