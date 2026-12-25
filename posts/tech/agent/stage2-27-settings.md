---
title: "配置与环境变量 ⭐"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶
seriesOrder: 28
slug: stage2-27-settings
summary: "官方：https://fastapi.tiangolo.com/advanced/settings/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 27-settings</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/settings/（MIT">https://fastapi.tiangolo.com/zh/advanced/settings/（MIT</a></small>

许可）

## 本节目标

- 能用 pydantic-settings 的 BaseSettings 读环境变量
- 能写 Settings 加 get_settings 加 Depends 全套
- 知道用 lru_cache 缓存 get_settings 避免重复读配置
- 能用 .env 文件提供配置
- 能在测试里覆盖 get_settings 换测试配置
