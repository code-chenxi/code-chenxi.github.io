---
title: "OAuth2 作用域"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 13
slug: stage2-detail-12-security-oauth2-scopes
summary: "Scope 是 token 的权限清单：登录时授予、接口处用 Security(..., scopes=[...]) 声明需要哪些，缺了就 403。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 12-security-oauth2-scopes</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/security/oauth2-scopes/（MIT">https://fastapi.tiangolo.com/zh/advanced/security/oauth2-scopes/（MIT</a></small>

许可）

## 本节目标

- 能写带 scopes 的 Security 依赖
- 分清 401/403
- 知道 scope 授予时要取交集
