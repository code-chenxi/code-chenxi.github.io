---
title: "服务器推送事件 SSE：浏览器原生流式 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 46
slug: stage1-brief-44-server-sent-events
summary: "SSE（Server-Sent Events）是浏览器原生支持的服务端推送格式：text/event-stream，前端用 EventSource 订阅，断线自动重连。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 44-server-sent-events</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/server-sent-events/">https://fastapi.tiangolo.com/tutorial/server-sent-events/</a></small>

SSE（Server-Sent Events）是浏览器原生支持的服务端推送格式：`text/event-stream`，前端用 `EventSource` 订阅，断线自动重连。 FastAPI 0.135 起原生支持：路由 yield 条目并声明 `response_class=EventSourceResponse`，其余和 JSON Lines 几乎一样。

## 本节目标

- 能用 EventSourceResponse 发 SSE
- 知道事件的 data/event/id 字段
- 知道断线续传靠 Last-Event-ID

## 核心要点速览

- **格式是字段块**：每个事件由 `data:`、`event:`、`id:`、`retry:` 等行组成，事件间空行分隔。data 里通常放 JSON 字符串。
- **两件套导入**：`from fastapi.sse import EventSourceResponse, ServerSentEvent`；路由加 `response_class=EventSourceResponse` 后 yield 即可。
- **yield 普通模型也行**：yield Pydantic 模型会自动 JSON 编码进 `data:` 字段；要带事件名/id 时 yield `ServerSentEvent(data=..., event=..., id=...)`。
- **raw_data 发原始文本**：`ServerSentEvent(raw_data="[DONE]")` 不做 JSON 编码，适合日志行和结束哨兵值；与 `data` 二选一，不能同时给。
- **断线重连带 Last-Event-ID**：浏览器重连时自动带上最后收到的事件 id 在 `Last-Event-ID` 头里，服务端据此续传，前提是每个事件都给了 id。
- **POST 也能 SSE**：SSE 不限于 GET。聊天类接口用 POST 带请求体、响应流式推 token，是常见组合（浏览器 EventSource 只支持 GET，POST 要用 fetch 手读流）。
- **EventSource 的限制**：原生 EventSource 不能自定义请求头（带不了 Authorization），认证要靠 Cookie；需要带 JWT 头时用 fetch 流式读取自己解析。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/server-sent-events/)。

你可以使用**服务器发送事件**（SSE）向客户端流式发送数据。

这类似于[流式传输 JSON Lines](https://fastapi.tiangolo.com/zh/tutorial/stream-json-lines/)，但使用 `text/event-stream` 格式，浏览器原生通过 [`EventSource` API](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) 支持。

SSE 是一种通过 HTTP 从服务器向客户端流式传输数据的标准。

官方本节结构：

- 什么是服务器发送事件？
- 使用 FastAPI 流式传输 SSE
- 非 async 的*路径操作函数*
- 无返回类型
- `ServerSentEvent`
- 原始数据
- 使用 `Last-Event-ID` 恢复
- 使用 POST 的 SSE
- 技术细节

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from collections.abc import AsyncIterable<br>
from fastapi import FastAPI<br>
from fastapi.sse import EventSourceResponse, ServerSentEvent<br>
from pydantic import BaseModel<br>
<br>
app = FastAPI()<br>
<br>
class Prompt(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;text: str<br>
<br>
@app.post(&quot;/chat/stream&quot;, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">response_class=EventSourceResponse</span>)<br>
async def stream_chat(prompt: Prompt) -&gt; AsyncIterable[ServerSentEvent]:<br>
&nbsp;&nbsp;&nbsp;&nbsp;for i, word in enumerate(prompt.text.split()):<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">yield ServerSentEvent(data=word, event=&quot;token&quot;, id=str(i))</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">yield ServerSentEvent(raw_data=&quot;[DONE]&quot;, event=&quot;done&quot;)</span>
</div>

## 项目对照（agent-starter）（增补）

agent-starter 的网页聊天若用原生 EventSource，SSE 省去手写解析且自带重连；但 JWT 在 Authorization 头里带不过去，
要么改 Cookie 认证，要么前端 fetch 手读流。先想清认证方式再选 JSON Lines 还是 SSE，别写到一半推倒。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. SSE 事件由哪些字段组成？
2. data 与 raw_data 区别？
3. EventSource 带不了 Authorization 头怎么办？

<details><summary>答案</summary>

1. data/event/id/retry/comment 等行，空行分隔事件。
2. data 做 JSON 编码，raw_data 原样发送，二选一。
3. 改 Cookie 认证，或用 fetch 流式读取手动解析。

</details>

## 总结

- **格式是字段块**：每个事件由 `data:`、`event:`、`id:`、`retry:` 等行组成，事件间空行分隔。
- **两件套导入**：`from fastapi.sse import EventSourceResponse, ServerSentEvent`。
- **yield 普通模型也行**：yield Pydantic 模型会自动 JSON 编码进 `data:` 字段。
