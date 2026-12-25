---
title: "流式 JSON Lines：逐条推送结构化数据 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 43
slug: stage1-43-stream-json-lines
summary: "模型生成回复是逐 token 出的，等全部生成完再返回，用户要干等。流式响应让服务端边产生边发送，客户端边收边显示。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 43-stream-json-lines</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/stream-json-lines/">https://fastapi.tiangolo.com/tutorial/stream-json-lines/</a></small>

## 本节目标

- 能说清流式传输是数据未全部准备好就逐项发送，客户端可边收边处理。
- 知道 JSON Lines 每行一个 JSON 对象、内容类型为 application/jsonl。
- 会用 yield + AsyncIterable[模型] 写 JSON Lines 流，同步版用 Iterable。
- 知道它适合流式传输 AI LLM、日志、遥测等结构化数据。

<details>
<summary>核心要点速览</summary>

- **yield 即流式**：路由函数里用 `yield` 逐个产出条目，FastAPI 自动组装成流式响应；函数因此成为生成器（async 版是异步生成器）。
- **返回注解写 AsyncIterable[模型]**：`async def stream() -> AsyncIterable[Chunk]`，FastAPI 按模型校验、过滤、序列化每个条目，并写进 OpenAPI 文档。
- **一行一个 JSON**：响应体每行一个独立 JSON 对象，行与行用换行分隔。客户端按行切分、逐行 `json.loads`，不用等完整响应。
- **同步版用 Iterable**：普通 `def` 路由 yield 时注解写 `Iterable[Chunk]`，FastAPI 放线程池跑，不阻塞事件循环。
- **不写注解也能流**：省略返回注解时走 `jsonable_encoder` 转换，但失去校验与文档，性能也差些——新代码把注解写上。
- **状态码在首块前定死**：流一旦开始发送，HTTP 状态码和响应头已发出，中途出错不能改成 500，只能在流里发错误条目或直接断开。
- **适合机器消费**：JSON Lines 是给程序读的（httpx、fetch 流式读取）；浏览器原生 EventSource 读的是下一节的 SSE 格式。

</details>

当你想以“流”的方式发送一系列数据时，可以使用 JSON Lines。

> **注意**
>
> 新增于 FastAPI 0.134.0。

## 什么是流

“流式传输”数据意味着你的应用会在整段数据全部准备好之前，就开始把每个数据项发送给客户端。

也就是说，它会先发送第一个数据项，客户端会接收并开始处理它，而此时你的应用可能还在生成下一个数据项。

```text
sequenceDiagram
    participant App
    participant Client

    App->>App: Produce Item 1
    App->>Client: Send Item 1
    App->>App: Produce Item 2
    Client->>Client: Process Item 1
    App->>Client: Send Item 2
    App->>App: Produce Item 3
    Client->>Client: Process Item 2
    App->>Client: Send Item 3
    Client->>Client: Process Item 3
    Note over App: Keeps producing...
    Note over Client: Keeps consuming...
```

它甚至可以是一个无限流，你可以一直持续发送数据。

## JSON Lines

在这些场景中，常见的做法是发送 “JSON Lines”，这是一种每行发送一个 JSON 对象的格式。

响应的内容类型是 `application/jsonl`（而不是 `application/json`），响应体类似这样：

```json
{"name": "Plumbus", "description": "A multi-purpose household device."}
{"name": "Portal Gun", "description": "A portal opening device."}
{"name": "Meeseeks Box", "description": "A box that summons a Meeseeks."}
```

它与 JSON 数组（相当于 Python 的 list）非常相似，但不是用 `[]` 包裹、并在各项之间使用 `,` 分隔，而是每行一个 JSON 对象，彼此以换行符分隔。

> **注意**
>
> 关键在于你的应用可以逐行生成数据，而客户端在消费前面的行。

> **技术细节**
>
> 由于每个 JSON 对象将以换行分隔，它们的内容中不能包含字面量换行符，但可以包含转义换行符（`\n`），这属于 JSON 标准的一部分。
>
> 不过通常你无需操心，这些都会自动完成，继续阅读即可。🤓

## 使用场景

你可以用它来从 AI LLM 服务、日志或遥测中流式传输数据，或其他可以用 JSON 项目来结构化的数据。

> **提示**
>
> 如果你想流式传输二进制数据，例如视频或音频，请查看进阶指南：[流式传输数据](https://fastapi.tiangolo.com/zh/advanced/stream-data/)。

## 使用 FastAPI 流式传输 JSON Lines

要在 FastAPI 中流式传输 JSON Lines，可以在路径操作函数中不用 `return`，而是用 `yield` 逐个产生每个数据项。

```python
from collections.abc import AsyncIterable, Iterable

from fastapi import FastAPI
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

@app.get("/items/stream")
async def stream_items() -> AsyncIterable[Item]:
    for item in items:
        yield item

# Code below omitted 👇
```

如果你要返回的每个 JSON 项是类型 `Item`（一个 Pydantic 模型），并且这是一个异步函数，你可以将返回类型声明为 `AsyncIterable[Item]`：

```python
from collections.abc import AsyncIterable, Iterable

from fastapi import FastAPI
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

@app.get("/items/stream")
async def stream_items() -> AsyncIterable[Item]:
    for item in items:
        yield item

# Code below omitted 👇
```

如果你声明了返回类型，FastAPI 会用它来验证数据、在 OpenAPI 中生成文档、进行过滤，并使用 Pydantic 进行序列化。

> **提示**
>
> 由于 Pydantic 会在 Rust 侧进行序列化，如果你声明了返回类型，将获得更高的性能。

### 非异步的*路径操作函数*

你也可以使用常规的 `def` 函数（不带 `async`），并以同样的方式使用 `yield`。

FastAPI 会确保其正确运行，不会阻塞事件循环。

因为这个函数不是异步的，合适的返回类型是 `Iterable[Item]`：

```python
# Code above omitted 👆

@app.get("/items/stream-no-async")
def stream_items_no_async() -> Iterable[Item]:
    for item in items:
        yield item

# Code below omitted 👇
```

### 无返回类型

你也可以省略返回类型。此时 FastAPI 会使用 [`jsonable_encoder`](https://fastapi.tiangolo.com/zh/tutorial/encoder/) 将数据转换为可序列化为 JSON 的形式，然后以 JSON Lines 发送。

```python
# Code above omitted 👆

@app.get("/items/stream-no-annotation")
async def stream_items_no_annotation():
    for item in items:
        yield item

# Code below omitted 👇
```

## 服务器发送事件（SSE）

FastAPI 还对 Server-Sent Events（SSE）提供一等支持，它们与此非常相似，但有一些额外细节。你可以在下一章了解更多：[服务器发送事件（SSE）](https://fastapi.tiangolo.com/zh/tutorial/server-sent-events/)。🤓

## 总结

- **yield 即流式**：路由函数里用 `yield` 逐个产出条目，FastAPI 自动组装成流式响应。
- **返回注解写 AsyncIterable[模型]**：`async def stream() -> AsyncIterable[Chunk]`，FastAPI 按模型校验、过滤、序列化每个条目，并写进 OpenAPI 文档。
- **一行一个 JSON**：响应体每行一个独立 JSON 对象，行与行用换行分隔。
