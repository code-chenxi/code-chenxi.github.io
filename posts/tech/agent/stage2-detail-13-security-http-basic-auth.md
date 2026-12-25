---
title: "HTTP 基本认证"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 14
slug: stage2-detail-13-security-http-basic-auth
summary: "HTTPBasic 是最古老的认证：浏览器弹窗输账号密码，base64 编码随请求发——只配 HTTPS，只适合内部小工具。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 13-security-http-basic-auth</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/security/http-basic-auth/（MIT">https://fastapi.tiangolo.com/zh/advanced/security/http-basic-auth/（MIT</a></small>

许可）

## 本节目标

- 能写 HTTPBasic 保护接口
- 知道 compare_digest 的原因
- 说清 Basic 的适用边界
