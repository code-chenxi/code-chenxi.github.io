---
title: "WebSockets 长连接"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 21
slug: stage2-20-websockets
summary: "官方：https://fastapi.tiangolo.com/advanced/websockets/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 20-websockets</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/websockets/（MIT">https://fastapi.tiangolo.com/zh/advanced/websockets/（MIT</a></small>

许可）

## 本节目标

- 能写 @app.websocket 端点并 accept 后收发文本
- 能处理 WebSocketDisconnect 断开
- 能在 WebSocket 里用依赖以及 Cookie/Header 参数
