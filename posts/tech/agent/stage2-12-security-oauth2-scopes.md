---
title: "OAuth2 作用域"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 13
slug: stage2-12-security-oauth2-scopes
summary: "Scope 是 token 的权限清单：登录时授予、接口处用 Security(..., scopes=[...]) 声明需要哪些，缺了就 403。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 12-security-oauth2-scopes</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/security/oauth2-scopes/（MIT">https://fastapi.tiangolo.com/zh/advanced/security/oauth2-scopes/（MIT</a></small>

许可）

## 本节目标

- 能在 OAuth2PasswordBearer 里声明 scopes 及说明
- 能用 Security(..., scopes=[...]) 给依赖要求作用域
- 能用 SecurityScopes 在依赖里拿到所需作用域并校验 token
- 知道作用域只是表示权限的字符串并会进 OpenAPI 文档
