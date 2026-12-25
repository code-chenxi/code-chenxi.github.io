---
title: "OpenTelemetry 可观测性"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 23
slug: stage2-22-opentelemetry
summary: "官方：https://fastapi.tiangolo.com/advanced/opentelemetry/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 22-opentelemetry</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/opentelemetry/（MIT">https://fastapi.tiangolo.com/zh/advanced/opentelemetry/（MIT</a></small>

许可）

## 本节目标

- 能区分指标、追踪与日志三类遥测及 span 的含义
- 知道装 fastapi[standard] 后默认有 HTTP 追踪指标日志
- 能用 FASTAPI_OTEL_AUTO_CONFIGURE 与 OTLP 端点把数据发到监控服务
- 能用 telemetry 字典传 provider 并开关 tracing/metrics/logs
- 知道异常日志可能含敏感信息、可过滤或关 logs
