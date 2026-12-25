---
title: "响应 Cookie"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 8
slug: stage2-07-response-cookies
summary: "response.set_cookie 把状态种回浏览器：登录态、偏好、会话 id 都靠它，httponly/samesite/secure 三个开关决定安不安全。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 07-response-cookies</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-cookies/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-cookies/（MIT</a></small>

许可）

## 本节目标

- 能用 Response 参数的 set_cookie 种 Cookie 并照常返回对象
- 知道临时 Response 的 Cookie 会并入最终响应且 response_model 仍过滤
- 能在依赖项里声明 Response 参数设置 Cookie
- 能直接返回带 Cookie 的 JSONResponse 并自担数据正确性
