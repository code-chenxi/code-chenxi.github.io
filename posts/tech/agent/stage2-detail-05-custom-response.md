---
title: "自定义响应"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段2 · Agent进阶（01-学习版）
seriesOrder: 6
slug: stage2-detail-05-custom-response
summary: "继承 Response 并重写 render，就能让接口默认吐 XML、CSV 等任意格式，还能设为全应用的 default_response_class。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 05-custom-response</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/custom-response/（MIT">https://fastapi.tiangolo.com/zh/advanced/custom-response/（MIT</a></small>

许可）

## 本节目标

- 能写出一个自定义 Response 子类
- 知道 response_class 与 default_response_class 区别
- 先查现成响应类再自造
