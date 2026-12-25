---
title: "反向代理之后"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 19
slug: stage2-18-behind-a-proxy
summary: "上线后应用躲在 Nginx 后面：路径前缀靠 root_path、真实 IP 与协议靠转发头，配错了文档和跳转全是错地址。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 18-behind-a-proxy</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/behind-a-proxy/（MIT">https://fastapi.tiangolo.com/zh/advanced/behind-a-proxy/（MIT</a></small>

许可）

## 本节目标

- 知道转发头默认不被信任、要用 --forwarded-allow-ips 指定可信 IP
- 能说清 X-Forwarded-For/Proto/Host 各保留什么
- 能用 --root-path 处理代理移除路径前缀的场景
- 知道 root_path 会生成 OpenAPI 的 server 且可关掉
- 能用 servers 声明额外的预发布与生产地址
