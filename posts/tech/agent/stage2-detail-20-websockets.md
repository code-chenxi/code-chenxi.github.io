---
title: "WebSockets 长连接"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 21
slug: stage2-detail-20-websockets
summary: "官方：https://fastapi.tiangolo.com/advanced/websockets/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 20-websockets</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/websockets/（MIT">https://fastapi.tiangolo.com/zh/advanced/websockets/（MIT</a></small>

许可）

## 本节目标

- 能说清 accept、close(code)、WebSocketDisconnect 各在何时用
- 能独立写出带广播和断开清理的聊天室端点
- 能判断本项目流式输出该用 SSE 还是 WebSocket，并说出理由
