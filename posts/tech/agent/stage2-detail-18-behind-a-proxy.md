---
title: "反向代理之后"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 19
slug: stage2-detail-18-behind-a-proxy
summary: "上线后应用躲在 Nginx 后面：路径前缀靠 root_path、真实 IP 与协议靠转发头，配错了文档和跳转全是错地址。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 18-behind-a-proxy</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/behind-a-proxy/（MIT">https://fastapi.tiangolo.com/zh/advanced/behind-a-proxy/（MIT</a></small>

许可）

## 本节目标

- 能用 root_path 模拟代理前缀
- 知道转发头可信边界
- 说清 Nginx 三个要点
