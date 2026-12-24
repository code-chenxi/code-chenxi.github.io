---
title: "JSON 编码器 jsonable_encoder"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 28
slug: stage1-detail-26-encoder
summary: "能说清哪些类型不能直接 JSON 序列化，jsonable_encoder 如何处理。知道什么时候框架自动编码、什么时候必须手动调。理解编码单向性与读回还原的方式，留意 Decimal 精度细节。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 26-encoder</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/encoder/">https://fastapi.tiangolo.com/tutorial/encoder/</a></small>

## 本节目标

- 能说清哪些类型不能直接 JSON 序列化，jsonable_encoder 如何处理。
- 知道什么时候框架自动编码、什么时候必须手动调。
- 理解编码单向性与读回还原的方式，留意 Decimal 精度细节。

<details>
<summary>核心要点速览</summary>

- JSON 只认 dict/list/str/int/float/bool/None；`datetime`、`UUID`、`Decimal`、`set`、Pydantic 模型都不能直接 `json.dumps`。
- `jsonable_encoder(obj)` 递归转换：datetime→ISO 字符串、UUID→字符串、set→list、模型→dict，嵌套结构一并处理。
- 典型场景：存进文档型/NoSQL 存储（只接受 JSON 类型）、写 JSON 文件、拼日志、传给只认 JSON 的下游。
- 接口直接 `return` 模型或含 datetime 的 dict 时框架自动编码，**不需要手动调**；手动调是给「不经响应通道」的场合。
- 细节：裸 `Decimal` 编成 float，模型里的 `Decimal` 字段编成字符串保精度——金额场景要留意，别默认 float。
- 转换是单向的：编码后 datetime 变字符串，读回来要靠模型校验还原（`Model.model_validate(stored)`）。
- 可传 `exclude`/`by_alias` 等参数控制字段，与 `model_dump` 的选项相通。
- 它解决的是「类型兼容」不是「校验」：数据合不合法仍靠 Pydantic 模型把关。
- 类比 Java：Jackson 的 `ObjectMapper.convertValue` 把对象转 Map，思路相同。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/encoder/)。增补内容单独标注，不与官方混排。

在某些情况下，您可能需要将数据类型（如Pydantic模型）转换为与JSON兼容的数据类型（如`dict`、`list`等）。

比如，如果您需要将其存储在数据库中。

对于这种要求， **FastAPI**提供了`jsonable_encoder()`函数。

### 使用`jsonable_encoder`

让我们假设你有一个数据库名为`fake_db`，它只能接收与JSON兼容的数据。

例如，它不接收`datetime`这类的对象，因为这些对象与JSON不兼容。

因此，`datetime`对象必须转换为包含[ISO 格式](https://en.wikipedia.org/wiki/ISO_8601)的`str`类型对象。

同样，这个数据库也不会接收Pydantic模型（带有属性的对象），而只接收`dict`。

对此你可以使用`jsonable_encoder`。

它接收一个对象，比如Pydantic模型，并会返回一个JSON兼容的版本：

```python
from datetime import datetime

from fastapi import FastAPI
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel

fake_db = {}

class Item(BaseModel):
    title: str
    timestamp: datetime
    description: str | None = None

app = FastAPI()

@app.put("/items/{id}")
def update_item(id: str, item: Item):
    json_compatible_item_data = jsonable_encoder(item)
    fake_db[id] = json_compatible_item_data
```

在这个例子中，它将Pydantic模型转换为`dict`，并将`datetime`转换为`str`。

调用它的结果后就可以使用Python标准编码中的[`json.dumps()`](https://docs.python.org/3/library/json.html#json.dumps)。

这个操作不会返回一个包含JSON格式（作为字符串）数据的庞大的`str`。它将返回一个Python标准数据结构（例如`dict`），其值和子值都与JSON兼容。

> **注意**
>
> `jsonable_encoder`实际上是**FastAPI**内部用来转换数据的。但是它在许多其他场景中也很有用。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi.encoders import jsonable_encoder<br>
<br>
task = Task(id=uuid.uuid4(), title=&quot;写周报&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;created_at=datetime.now(timezone.utc),<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">price=Decimal(&quot;19.90&quot;)</span>, tags={&quot;work&quot;})<br>
stored = <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">jsonable_encoder(task)</span>   # 纯 dict/str/list，可 json.dumps<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">fake_db[stored[&quot;id&quot;]] = stored</span>
</div>

## 项目对照（agent-starter）（增补）

- 会话与任务记录若存 JSON 文件：写入前 jsonable_encoder，读回 model_validate，格式稳定可迁移。
- 工具执行结果写日志时先编码，避免日志代码因 datetime/Decimal 报错反而掩盖业务问题。
- 接口 return 不要手动编码，框架自动做；只在落盘、日志、下游传递处手动调，职责清楚。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/encoder/

## 总结

- JSON 只认 dict/list/str/int/float/bool/None。
- `jsonable_encoder(obj)` 递归转换：datetime→ISO 字符串、UUID→字符串、set→list、模型→dict，嵌套结构一并处理。
- 典型场景：存进文档型/NoSQL 存储（只接受 JSON 类型）、写 JSON 文件、拼日志、传给只认 JSON 的下游。

- [ ] 能列举五种不能直接 json.dumps 的类型及编码结果。
- [ ] 能说清自动编码与手动编码的场合分工。
- [ ] 知道 Decimal 两种编码结果的差别与金额处理原则。
- [ ] 运行示例，确认类型转换与 fake_db 可 dumps 两处断言通过。
