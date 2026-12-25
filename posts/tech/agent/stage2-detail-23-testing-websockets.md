---
title: "测试 WebSockets"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 24
slug: stage2-detail-23-testing-websockets
summary: "官方：https://fastapi.tiangolo.com/advanced/testing-websockets/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 23-testing-websockets</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/testing-websockets/（MIT">https://fastapi.tiangolo.com/zh/advanced/testing-websockets/（MIT</a></small>

许可）

## 本节目标

- 能写回声往返、拒绝连接、多连接广播三类测试
- 知道 receive 阻塞的后果及防挂死手段
- 能列出本项目流式通道上线前要测的四种情况
