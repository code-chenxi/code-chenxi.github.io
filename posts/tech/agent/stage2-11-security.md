---
title: "安全进阶"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段 2 高级用户指南
seriesOrder: 12
slug: stage2-11-security
summary: "安全方案本质是特殊依赖：APIKey、HTTPBearer、OAuth2 各声明一种凭证长相，框架负责从请求里取、文档里展示。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 11-security</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/security/（MIT">https://fastapi.tiangolo.com/zh/advanced/security/（MIT</a></small>

许可）

## 本节目标

- 知道高级安全是在教程安全性之外的附加功能
- 知道后续章节基于教程安全性的相同概念
- 能按用例到对应安全章节找方案

## 附加特性 { #additional-features }

除 [教程 - 用户指南: 安全性](https://fastapi.tiangolo.com/zh/tutorial/security/index/) 中涵盖的功能之外，还有一些额外的功能来处理安全性。

> **提示：提示**
>
>
> 接下来的章节**并不一定是 "高级的"**。
>
> 而且对于你的使用场景来说，解决方案很可能就在其中。

## 先阅读教程 { #read-the-tutorial-first }

接下来的部分假设你已经阅读了主要的 [教程 - 用户指南: 安全性](https://fastapi.tiangolo.com/zh/tutorial/security/index/)。

它们都基于相同的概念，但支持一些额外的功能。
