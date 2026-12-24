---
title: "服务器推送事件 SSE：浏览器原生流式 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 46
slug: stage1-detail-44-server-sent-events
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

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/server-sent-events/)。增补内容单独标注，不与官方混排。

你可以使用**服务器发送事件**（SSE）向客户端流式发送数据。

这类似于[流式传输 JSON Lines](https://fastapi.tiangolo.com/zh/tutorial/stream-json-lines/)，但使用 `text/event-stream` 格式，浏览器原生通过 [`EventSource` API](https://developer.mozilla.org/en-US/docs/Web/API/EventSource) 支持。

> **注意**
>
> 新增于 FastAPI 0.135.0。

### 什么是服务器发送事件？

SSE 是一种通过 HTTP 从服务器向客户端流式传输数据的标准。

每个事件是一个带有 `data`、`event`、`id` 和 `retry` 等“字段”的小文本块，以空行分隔。

看起来像这样：

```text
data: {"name": "Portal Gun", "price": 999.99}

data: {"name": "Plumbus", "price": 32.99}
```

SSE 常用于 AI 聊天流式输出、实时通知、日志与可观测性，以及其他服务器向客户端推送更新的场景。

> **提示**
>
> 如果你想流式传输二进制数据（例如视频或音频），请查看高级指南：[流式传输数据](https://fastapi.tiangolo.com/zh/advanced/stream-data/)。

### 使用 FastAPI 流式传输 SSE

要在 FastAPI 中流式传输 SSE，在你的*路径操作函数*中使用 `yield`，并设置 `response_class=EventSourceResponse`。

从 `fastapi.sse` 导入 `EventSourceResponse`：

```python
from collections.abc import AsyncIterable, Iterable

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None

items = [
    Item(name="Plumbus", description="A multi-purpose household device."),
    Item(name="Portal Gun", description="A portal opening device."),
    Item(name="Meeseeks Box", description="A box that summons a Meeseeks."),
]

@app.get("/items/stream", response_class=EventSourceResponse)
async def sse_items() -> AsyncIterable[Item]:
    for item in items:
        yield item

# Code below omitted 👇
```

每个被 yield 的项会被编码为 JSON，并放入 SSE 事件的 `data:` 字段发送。

如果你将返回类型声明为 `AsyncIterable[Item]`，FastAPI 将使用它通过 Pydantic对数据进行**校验**、**文档化**和**序列化**。

```python
from collections.abc import AsyncIterable, Iterable

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None

items = [
    Item(name="Plumbus", description="A multi-purpose household device."),
    Item(name="Portal Gun", description="A portal opening device."),
    Item(name="Meeseeks Box", description="A box that summons a Meeseeks."),
]

@app.get("/items/stream", response_class=EventSourceResponse)
async def sse_items() -> AsyncIterable[Item]:
    for item in items:
        yield item

# Code below omitted 👇
```

> **提示**
>
> 由于 Pydantic 会在**Rust** 端序列化它，相比未声明返回类型，你将获得更高的**性能**。

#### 非 async 的*路径操作函数*

你也可以使用常规的 `def` 函数（没有 `async`），并以同样的方式使用 `yield`。

FastAPI 会确保其正确运行，从而不阻塞事件循环。

由于此时函数不是 async，正确的返回类型应为 `Iterable[Item]`：

```python
# Code above omitted 👆

@app.get("/items/stream-no-async", response_class=EventSourceResponse)
def sse_items_no_async() -> Iterable[Item]:
    for item in items:
        yield item

# Code below omitted 👇
```

#### 无返回类型

你也可以省略返回类型。FastAPI 将使用 [`jsonable_encoder`](https://fastapi.tiangolo.com/zh/tutorial/encoder/) 转换数据并发送。

```python
# Code above omitted 👆

@app.get("/items/stream-no-annotation", response_class=EventSourceResponse)
async def sse_items_no_annotation():
    for item in items:
        yield item

# Code below omitted 👇
```

### `ServerSentEvent`

如果你需要设置 `event`、`id`、`retry` 或 `comment` 等 SSE 字段，你可以 yield `ServerSentEvent` 对象，而不是直接返回数据。

从 `fastapi.sse` 导入 `ServerSentEvent`：

```python
from collections.abc import AsyncIterable

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    price: float

items = [
    Item(name="Plumbus", price=32.99),
    Item(name="Portal Gun", price=999.99),
    Item(name="Meeseeks Box", price=49.99),
]

@app.get("/items/stream", response_class=EventSourceResponse)
async def stream_items() -> AsyncIterable[ServerSentEvent]:
    yield ServerSentEvent(comment="stream of item updates")
    for i, item in enumerate(items):
        yield ServerSentEvent(data=item, event="item_update", id=str(i + 1), retry=5000)
```

`data` 字段始终会被编码为 JSON。你可以传入任何可被序列化为 JSON 的值，包括 Pydantic 模型。

### 原始数据

如果你需要发送**不**进行 JSON 编码的数据，请使用 `raw_data` 而不是 `data`。

这对于发送预格式化文本、日志行或特殊的 "哨兵" 值（例如 `[DONE]`）很有用。

```python
from collections.abc import AsyncIterable

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent

app = FastAPI()

@app.get("/logs/stream", response_class=EventSourceResponse)
async def stream_logs() -> AsyncIterable[ServerSentEvent]:
    logs = [
        "2025-01-01 INFO  Application started",
        "2025-01-01 DEBUG Connected to database",
        "2025-01-01 WARN  High memory usage detected",
    ]
    for log_line in logs:
        yield ServerSentEvent(raw_data=log_line)
```

> **注意**
>
> `data` 和 `raw_data` 是互斥的。每个 `ServerSentEvent` 上只能设置其中一个。

### 使用 `Last-Event-ID` 恢复

当连接中断后浏览器重新连接时，会在 `Last-Event-ID` 头中发送上次收到的 `id`。

你可以将其读取为一个请求头参数，并据此从客户端离开的地方恢复流：

```python
from collections.abc import AsyncIterable
from typing import Annotated

from fastapi import FastAPI, Header
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    price: float

items = [
    Item(name="Plumbus", price=32.99),
    Item(name="Portal Gun", price=999.99),
    Item(name="Meeseeks Box", price=49.99),
]

@app.get("/items/stream", response_class=EventSourceResponse)
async def stream_items(
    last_event_id: Annotated[int | None, Header()] = None,
) -> AsyncIterable[ServerSentEvent]:
    start = last_event_id + 1 if last_event_id is not None else 0
    for i, item in enumerate(items):
        if i < start:
            continue
        yield ServerSentEvent(data=item, id=str(i))
```

### 使用 POST 的 SSE

SSE 适用于**任意 HTTP 方法**，不仅仅是 `GET`。

这对像 [MCP](https://modelcontextprotocol.io) 这样通过 `POST` 传输 SSE 的协议很有用：

```python
from collections.abc import AsyncIterable

from fastapi import FastAPI
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel

app = FastAPI()

class Prompt(BaseModel):
    text: str

@app.post("/chat/stream", response_class=EventSourceResponse)
async def stream_chat(prompt: Prompt) -> AsyncIterable[ServerSentEvent]:
    words = prompt.text.split()
    for word in words:
        yield ServerSentEvent(data=word, event="token")
    yield ServerSentEvent(raw_data="[DONE]", event="done")
```

### 技术细节

FastAPI 开箱即用地实现了一些 SSE 的最佳实践。

- 当 15 秒内没有任何消息时，发送一个**保活 `ping` 注释**，以防某些代理关闭连接，正如 [HTML 规范：Server-Sent Events](https://html.spec.whatwg.org/multipage/server-sent-events.html#authoring-notes) 中建议的那样。
- 设置 `Cache-Control: no-cache` 响应头，**防止缓存**流。
- 设置特殊响应头 `X-Accel-Buffering: no`，以**防止**某些代理（如 Nginx）**缓冲**。

你无需做任何事，它开箱即用。🤓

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

agent-starter 流式二选一建议：主聊天接口用 POST + fetch 手读（能带 JWT、能传长 prompt），格式在 JSON Lines 与 SSE 间选一并写进接口文档；
若后续做「任务完成通知」这类服务端主动推送，再单独上 SSE + EventSource。无论哪种，事件模型（type 区分 text/tool_call/done/error）保持一致，前端渲染层可复用。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. SSE 心跳用什么形式？
2. 重连续传靠什么头？
3. POST SSE 适合什么场景？

<details><summary>答案</summary>

1. 注释行（冒号开头），如 ServerSentEvent(comment=...)。
2. Last-Event-ID，浏览器重连时自动带上。
3. 聊天类：请求体传 prompt，响应流式推 token。

</details>

## 总结

- **格式是字段块**：每个事件由 `data:`、`event:`、`id:`、`retry:` 等行组成，事件间空行分隔。
- **两件套导入**：`from fastapi.sse import EventSourceResponse, ServerSentEvent`。
- **yield 普通模型也行**：yield Pydantic 模型会自动 JSON 编码进 `data:` 字段。
