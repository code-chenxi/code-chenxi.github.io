---
title: "请求体多参数"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 10
slug: stage1-brief-08-body-multiple-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/body-multiple-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 08-body-multiple-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/body-multiple-params/">https://fastapi.tiangolo.com/tutorial/body-multiple-params/</a></small>

一个请求体里塞多个模型、或模型加单个标量时，FastAPI 默认把每个参数当请求体的一个键。用 `Body()` 控制嵌入方式与单值接收。

## 本节目标

- 能预判单/多模型参数的请求体结构
- 会用 Body() 接收标量并校验
- 知道加参数会改变请求体结构的连带影响

## 核心要点速览

- **多个模型参数时，每个参数名成为请求体的键**：`def f(a: ModelA, b: ModelB)` 期望 `{"a": {...}, "b": {...}}`。
- **单个模型默认不嵌入**：`def f(req: AgentRequest)` 期望请求体直接是字段对象，而不是 `{"req": {...}}`。
- **想让单模型也嵌入用 `Body(embed=True)`**：`Annotated[AgentRequest, Body(embed=True)]` 后请求体要带参数名键。
- **请求体里的单个标量用 `Body()` 标注**：`importance: Annotated[int, Body()]` 表示它来自请求体键而非查询参数。
- **Body() 同样带校验与文档参数**：gt/ge、examples、description 与 Query/Field 一致。
- **路径、查询、请求体多参数可任意组合**，判定规则不变：模型/Body 标注进请求体，简单类型默认进查询。
- **设计建议**：对外接口优先单模型不嵌入（调用方少套一层）；多模型场景多见于内部接口或批量操作。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/body-multiple-params/)。

既然我们已经知道了如何使用 `Path` 和 `Query`，下面让我们来了解一下请求体声明的更高级用法。

首先，毫无疑问地，你可以随意地混合使用 `Path`、`Query` 和请求体参数声明，**FastAPI** 会知道该如何处理。

你还可以通过将默认值设置为 `None` 来将请求体参数声明为可选参数：

官方本节结构：

- 混合使用 `Path`、`Query` 和请求体参数
- 多个请求体参数
- 请求体中的单一值
- 多个请求体参数和查询参数
- 嵌入单个请求体参数
- 总结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Body<br>
<br>
@app.post(&quot;/agent/run&quot;)<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">def run(req: AgentRequest, importance: Annotated[int, Body(ge=1, le=5)]):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;text&quot;: req.text, &quot;importance&quot;: importance}<br>
# 请求体: <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">{&quot;req&quot;: {&quot;text&quot;: &quot;...&quot;}, &quot;importance&quot;: 3}</span>  # 注意 req 被嵌入
</div>

## 项目对照（agent-starter）（增补）

- 若 /agent 将来要同时传请求和上下文（如 user 模型+request 模型），就是多参数请求体，调用方要按参数名套键。
- 只加一个标量开关（如 stream: bool）时，用 Body() 标注它进请求体，避免被当查询参数。
- 更常见做法是把标量直接加进 AgentRequest 字段，结构更扁平；多参数是备选不是首选。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 两个模型参数时请求体长什么样？
   <details><summary>看答案</summary>
   以参数名为键的对象：{"a": {...}, "b": {...}}。
   </details>
2. 单模型想嵌入参数名键怎么办？
   <details><summary>看答案</summary>
   Annotated[Model, Body(embed=True)]。
   </details>
3. 请求体里的单个 int 怎么声明？
   <details><summary>看答案</summary>
   Annotated[int, Body()]，否则会被当查询参数。
   </details>

## 总结

- **多个模型参数时，每个参数名成为请求体的键**：`def f(a: ModelA, b: ModelB)` 期望 `{"a": {...}, "b": {...}}`。
- **单个模型默认不嵌入**：`def f(req: AgentRequest)` 期望请求体直接是字段对象，而不是 `{"req": {...}}`。
- **想让单模型也嵌入用 `Body(embed=True)`**：`Annotated[AgentRequest, Body(embed=True)]` 后请求体要带参数名键。
