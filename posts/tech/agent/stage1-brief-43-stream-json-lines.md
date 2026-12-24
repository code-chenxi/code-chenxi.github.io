---
title: "流式 JSON Lines：逐条推送结构化数据 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 45
slug: stage1-brief-43-stream-json-lines
summary: "模型生成回复是逐 token 出的，等全部生成完再返回，用户要干等。流式响应让服务端边产生边发送，客户端边收边显示。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 43-stream-json-lines</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/stream-json-lines/">https://fastapi.tiangolo.com/tutorial/stream-json-lines/</a></small>

模型生成回复是逐 token 出的，等全部生成完再返回，用户要干等。流式响应让服务端**边产生边发送**，客户端边收边显示。 JSON Lines 格式：一行一个完整 JSON 对象，Content-Type 为 `application/jsonl`。FastAPI 0.134 起原生支持，路由里用 `yield` 代替 `return`。

## 本节目标

- 能用 AsyncIterable + yield 流式返回
- 知道逐行 JSON 的客户端处理方式

## 核心要点速览

- **yield 即流式**：路由函数里用 `yield` 逐个产出条目，FastAPI 自动组装成流式响应；函数因此成为生成器（async 版是异步生成器）。
- **返回注解写 AsyncIterable[模型]**：`async def stream() -> AsyncIterable[Chunk]`，FastAPI 按模型校验、过滤、序列化每个条目，并写进 OpenAPI 文档。
- **一行一个 JSON**：响应体每行一个独立 JSON 对象，行与行用换行分隔。客户端按行切分、逐行 `json.loads`，不用等完整响应。
- **同步版用 Iterable**：普通 `def` 路由 yield 时注解写 `Iterable[Chunk]`，FastAPI 放线程池跑，不阻塞事件循环。
- **不写注解也能流**：省略返回注解时走 `jsonable_encoder` 转换，但失去校验与文档，性能也差些——新代码把注解写上。
- **状态码在首块前定死**：流一旦开始发送，HTTP 状态码和响应头已发出，中途出错不能改成 500，只能在流里发错误条目或直接断开。
- **适合机器消费**：JSON Lines 是给程序读的（httpx、fetch 流式读取）；浏览器原生 EventSource 读的是下一节的 SSE 格式。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/stream-json-lines/)。

当你想以“流”的方式发送一系列数据时，可以使用 JSON Lines。

“流式传输”数据意味着你的应用会在整段数据全部准备好之前，就开始把每个数据项发送给客户端。

也就是说，它会先发送第一个数据项，客户端会接收并开始处理它，而此时你的应用可能还在生成下一个数据项。

官方本节结构：

- 什么是流
- JSON Lines
- 使用场景
- 使用 FastAPI 流式传输 JSON Lines
- 非异步的*路径操作函数*
- 无返回类型
- 服务器发送事件（SSE）

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from collections.abc import AsyncIterable<br>
from fastapi import FastAPI<br>
from pydantic import BaseModel<br>
<br>
app = FastAPI()<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">class Chunk(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;seq: int<br>
&nbsp;&nbsp;&nbsp;&nbsp;text: str<br>
<br>
@app.post(&quot;/agent/stream&quot;)<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">async def stream_reply() -&gt; AsyncIterable[Chunk]:</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;for i, piece in enumerate([&quot;计算&quot;, &quot;结果&quot;, &quot;是 101&quot;]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">yield Chunk(seq=i, text=piece)</span>   # 产出一个就发一个
</div>

## 项目对照（agent-starter）（增补）

agent-starter 接流式模型接口后，`/agent/stream` 逐块 yield 文本片段，前端打字机式显示，首字延迟从「整段生成完」降到「第一个 token」。
工具调用事件也能混在流里：`{"type": "tool_call", ...}` 与 `{"type": "text", ...}` 用 type 字段区分，前端分别渲染。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. JSON Lines 和普通 JSON 数组响应区别？
2. 流中途模型报错能改状态码吗？
3. 返回注解 AsyncIterable[Chunk] 的作用？

<details><summary>答案</summary>

1. 每行一个独立 JSON 对象、无外层括号逗号，可逐行解析、边收边处理。
2. 不能，响应头已发出，只能发错误条目或断开连接。
3. 让 FastAPI 逐条校验、过滤、序列化并生成文档。

</details>

## 总结

- **yield 即流式**：路由函数里用 `yield` 逐个产出条目，FastAPI 自动组装成流式响应。
- **返回注解写 AsyncIterable[模型]**：`async def stream() -> AsyncIterable[Chunk]`，FastAPI 按模型校验、过滤、序列化每个条目，并写进 OpenAPI 文档。
- **一行一个 JSON**：响应体每行一个独立 JSON 对象，行与行用换行分隔。
