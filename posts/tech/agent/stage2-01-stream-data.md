---
title: "流式数据 ⭐"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 2
slug: stage2-01-stream-data
summary: "StreamingResponse 把一个迭代器/异步生成器逐块发给客户端，首字节不必等全部内容生成完——这正是 LLM 逐 token 输出的地基。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 01-stream-data</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/stream-data/（MIT">https://fastapi.tiangolo.com/zh/advanced/stream-data/（MIT</a></small>

许可）

## 本节目标

- 能用 response_class=StreamingResponse 加 yield 流式发送字符串
- 能流式发送 bytes 且知道注解可省略
- 能写自定义 StreamingResponse 子类设置 media_type
- 知道结构化 JSON 数据应改用 JSON Lines 流
