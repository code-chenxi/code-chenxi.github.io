---
title: "HTTP 基本认证"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 14
slug: stage2-13-security-http-basic-auth
summary: "HTTPBasic 是最古老的认证：浏览器弹窗输账号密码，base64 编码随请求发——只配 HTTPS，只适合内部小工具。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 13-security-http-basic-auth</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/security/http-basic-auth/（MIT">https://fastapi.tiangolo.com/zh/advanced/security/http-basic-auth/（MIT</a></small>

许可）

## 本节目标

- 能用 HTTPBasic 依赖拿到 HTTPBasicCredentials
- 知道无凭证或凭证错误时返 401 并带 WWW-Authenticate: Basic
- 会用 secrets.compare_digest 校验用户名密码防时差攻击
- 知道非 ASCII 凭证要先 UTF-8 编码成 bytes 再比较
