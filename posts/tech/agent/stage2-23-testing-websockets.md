---
title: "测试 WebSockets"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 24
slug: stage2-23-testing-websockets
summary: "官方：https://fastapi.tiangolo.com/advanced/testing-websockets/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 23-testing-websockets</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/testing-websockets/（MIT">https://fastapi.tiangolo.com/zh/advanced/testing-websockets/（MIT</a></small>

许可）

## 本节目标

- 能用 TestClient 的 websocket_connect 连上端点测试
- 能在连接里 send_text 并断言 receive_text 的回复
- 知道 WebSocket 测试用 TestClient 即可、不必起真实服务器
