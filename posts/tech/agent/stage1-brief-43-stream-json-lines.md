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

模型生成回复是逐 token 出的，等全部生成完再返回，用户要干等。流式响应让服务端**边产生边发送**，客户端边收边显示。
JSON Lines 格式：一行一个完整 JSON 对象，Content-Type 为 `application/jsonl`。FastAPI 0.134 起原生支持，路由里用 `yield` 代替 `return`。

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

## 分段学

### 看图学示例

```python
from collections.abc import AsyncIterable
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Chunk(BaseModel):
    seq: int
    text: str

@app.post("/agent/stream")
async def stream_reply() -> AsyncIterable[Chunk]:
    for i, piece in enumerate(["计算", "结果", "是 101"]):
        yield Chunk(seq=i, text=piece)   # 产出一个就发一个
```

### 看图学示例

```python
from collections.abc import AsyncIterable
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Chunk(BaseModel):
    seq: int
    text: str

@app.post("/agent/stream")
async def stream_reply() -> AsyncIterable[Chunk]:
    for i, piece in enumerate(["计算", "结果", "是 101"]):
        yield Chunk(seq=i, text=piece)   # 产出一个就发一个
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">AsyncIterable[Chunk]</b>：返回类型声明为异步可迭代，框架逐个把产出序列化发出。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">yield Chunk</b>：产出一个发一个，客户端不用等全部生成完。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">class Chunk(BaseModel)</b>：每行 JSON 的结构用模型声明，流式输出也带校验。</span></div></div>
</div>

## 项目对照（agent-starter）

agent-starter 接流式模型接口后，`/agent/stream` 逐块 yield 文本片段，前端打字机式显示，首字延迟从「整段生成完」降到「第一个 token」。
工具调用事件也能混在流里：`{"type": "tool_call", ...}` 与 `{"type": "text", ...}` 用 type 字段区分，前端分别渲染。

## 一问一答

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
