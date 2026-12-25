---
title: "02 安装 AI Agent 技能"
date: 2026-12-25
category: 工具
tags: [Python, FastAPI, 工具]
column: Python Agent 学习
series: 工具
seriesOrder: 2
slug: tool-ai-agent-skills
summary: "安装 FastAPI 官方 AI Agent skill 并验证。"
---

FastAPI 为 AI coding agent 提供了一个官方 skill。它随包一起提供，因此它的指导会与你项目中安装的 FastAPI 版本保持一致，并在你更新 FastAPI 时随之更新。

在你的项目中安装 FastAPI 后，你可以使用 [Library Skills](https://library-skills.io/) 安装该 skill：

```powershell
uvx library-skills --copy
Test-Path .agents\skills\fastapi
```

详细排障见参考文档：[FastAPI 技能安装与排障（Windows）](https://code-chenxi.github.io/agent-starter/docs/learning/reference/windows-fastapi-setup/02-fastapi-skills-install-troubleshoot-windows.html)。
