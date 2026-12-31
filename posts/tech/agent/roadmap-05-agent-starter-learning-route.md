---
title: "agent-starter 学习路线：从 Python 到 Agent 应用"
date: 2026-12-31
category: 学习路线
tags: [Python, FastAPI, Agent, React]
column: Python Agent 学习
series: 学习路线
seriesOrder: 5
slug: roadmap-05-agent-starter-learning-route
summary: "agent-starter 最新学习结构：阶段 0 Python、阶段 1 FastAPI、阶段 2 项目实战、阶段 3 Agent 开发、阶段 4 前端开发 React，配套知识随用随查。"
---

学习工作台：[https://code-chenxi.github.io/agent-starter/](https://code-chenxi.github.io/agent-starter/)

这条路线按「先打基础、再学框架、然后在自己的项目上实战、最后做 Agent 和前端」的顺序排。每个阶段都有学习文档、代码示例和验收标准，学完一个阶段再进下一个；配套知识不单独排课，遇到再查。

## 阶段 0 Python 学习

按 Python 官方教程中文版 16 章走，从解释器、数据结构、控制流、函数、模块、类、异常，一直到标准库、虚拟环境和交互式编辑。这一阶段只解决一件事：Python 语言本身过关，后面学框架时不卡在语法上。

- 文档：官方教程中文原文
- 代码：`python-lab/`
- 验收：能独立写出带函数、类和异常处理的小程序

## 阶段 1 FastAPI 学习

FastAPI 官方教程全量：特性、Python 类型提示简介、并发 async / await，然后是教程-用户指南、高级用户指南、CLI、编辑器支持、使用 AI 开发、部署和诀窍。阶段 1 有单独的学习计划，放在最前面，先看计划再按顺序学。

- 文档：FastAPI 官方中文原文
- 代码：`ai-lab/`（tutorial / advanced / deploy / howto）
- 验收：能独立写出带数据库、认证、测试的 FastAPI 接口

## 阶段 2 项目实战

这一阶段不重复讲概念。阶段 1 学完，数据库、认证、测试、部署都已经会了；阶段 2 是任务单，把学过的东西用到自己的项目 `app/` 上：

1. 项目结构与配置管理
2. 数据库与 ORM
3. 认证与权限 JWT
4. 接口测试
5. 缓存与后台任务
6. 日志、错误处理与部署

每篇给出动手任务、回链阶段 1 对应原文、验收标准和常见坑。

- 代码：`app-lab/`
- 验收：自己的项目能跑、能测、能用 Docker 部署

## 阶段 3 Agent 开发

任务驱动，每篇在 `app/` 上动手实现一个 Agent 能力：

1. 调用大模型 API 与结构化输出
2. 工具调用与 Agent 循环
3. 流式响应 SSE
4. 对话持久化与任务管理
5. RAG
6. MCP
7. 可靠性与评估

概念只讲新东西，配代码示例和明确验收。

- 代码：`agent-lab/`
- 验收：能做出一个可部署、能调工具、带检索和评估的 Agent 应用

## 阶段 4 前端开发

React + TypeScript，任务驱动：环境与 Vite、组件与状态、调 FastAPI 接口、SSE 流式聊天界面、工具调用展示、部署。参考 React 官方文档（react.dev 中文）。这一阶段不进代码运行区，示例在本地项目里跑。

- 代码：`react-lab/`
- 验收：能给自己的 Agent 做一个流式聊天前端并部署

## 配套知识

随用随查，不单独排课：pytest 测试、httpx 客户端、SQLite 与 SQL 基础、日志 logging、Docker 基础、LLM 接口、Agent Loop 与工具注册、评估方法，以及类型注解、装饰器原理、上下文管理器、async / await、HTTP 协议、REST 接口设计、Pydantic、命令行与 Git。

其中装饰器、Pydantic、async 三篇是阶段 1 的前置，学 FastAPI 前先看这三篇。

## 学完能到什么程度

- 独立做 FastAPI 后端应用：数据库、登录认证、测试、Docker 部署
- 接大模型 API：结构化输出、流式响应
- Agent 核心：工具调用、Agent 循环、审批、对话持久化
- RAG、MCP、可靠性与评估
- React 前端：流式聊天界面

还没覆盖的：多 Agent 协作深挖、模型微调与本地部署、大规模生产运维。先把这条路线走完，再按需要补。


## 2026-12-31 更新

- 右键菜单图标与复制成功顶部提示、重新加载、去学习笔记
- 架构独立中文页（双语），首页跳转
- 顶部导航与蓝黑渐变指针全站统一，语言自定义下拉
- 思维导图页签修复、无序列表折叠面板
- 代码运行区 print 输出修复
