---
title: "请求体多参数"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 10
slug: stage1-detail-08-body-multiple-params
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

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/body-multiple-params/)。增补内容单独标注，不与官方混排。

既然我们已经知道了如何使用 `Path` 和 `Query`，下面让我们来了解一下请求体声明的更高级用法。

### 混合使用 `Path`、`Query` 和请求体参数

首先，毫无疑问地，你可以随意地混合使用 `Path`、`Query` 和请求体参数声明，**FastAPI** 会知道该如何处理。

你还可以通过将默认值设置为 `None` 来将请求体参数声明为可选参数：

```python
from typing import Annotated

from fastapi import FastAPI, Path
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

@app.put("/items/{item_id}")
async def update_item(
    item_id: Annotated[int, Path(title="The ID of the item to get", ge=0, le=1000)],
    q: str | None = None,
    item: Item | None = None,
):
    results = {"item_id": item_id}
    if q:
        results.update({"q": q})
    if item:
        results.update({"item": item})
    return results
```

> **注意**
>
> 请注意，在这种情况下，将从请求体获取的 `item` 是可选的。因为它的默认值为 `None`。

### 多个请求体参数

在上面的示例中，*路径操作*将期望一个具有 `Item` 的属性的 JSON 请求体，就像：

```json
{
    "name": "Foo",
    "description": "The pretender",
    "price": 42.0,
    "tax": 3.2
}
```

但是你也可以声明多个请求体参数，例如 `item` 和 `user`：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

class User(BaseModel):
    username: str
    full_name: str | None = None

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item, user: User):
    results = {"item_id": item_id, "item": item, "user": user}
    return results
```

在这种情况下，**FastAPI** 将注意到该函数中有多个请求体参数（两个 Pydantic 模型参数）。

因此，它将使用参数名称作为请求体中的键（字段名称），并期望一个类似于以下内容的请求体：

```json
{
    "item": {
        "name": "Foo",
        "description": "The pretender",
        "price": 42.0,
        "tax": 3.2
    },
    "user": {
        "username": "dave",
        "full_name": "Dave Grohl"
    }
}
```

> **注意**
>
> 请注意，即使 `item` 的声明方式与之前相同，但现在它被期望通过 `item` 键内嵌在请求体中。

**FastAPI** 将自动对请求中的数据进行转换，因此 `item` 参数将接收指定的内容，`user` 参数也是如此。

它将执行对复合数据的校验，并且像现在这样为 OpenAPI 模式和自动化文档对其进行记录。

### 请求体中的单一值

与使用 `Query` 和 `Path` 为查询参数和路径参数定义额外数据的方式相同，**FastAPI** 提供了一个同等的 `Body`。

例如，为了扩展先前的模型，你可能决定除了 `item` 和 `user` 之外，还想在同一请求体中具有另一个键 `importance`。

如果你就按原样声明它，因为它是一个单一值，**FastAPI** 将假定它是一个查询参数。

但是你可以使用 `Body` 指示 **FastAPI** 将其作为请求体的另一个键进行处理。

```python
from typing import Annotated

from fastapi import Body, FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

class User(BaseModel):
    username: str
    full_name: str | None = None

@app.put("/items/{item_id}")
async def update_item(
    item_id: int, item: Item, user: User, importance: Annotated[int, Body()]
):
    results = {"item_id": item_id, "item": item, "user": user, "importance": importance}
    return results
```

在这种情况下，**FastAPI** 将期望像这样的请求体：

```json
{
    "item": {
        "name": "Foo",
        "description": "The pretender",
        "price": 42.0,
        "tax": 3.2
    },
    "user": {
        "username": "dave",
        "full_name": "Dave Grohl"
    },
    "importance": 5
}
```

同样的，它将转换数据类型，校验，生成文档等。

### 多个请求体参数和查询参数

当然，除了请求体参数外，你还可以在任何需要的时候声明额外的查询参数。

由于默认情况下单一值会被解释为查询参数，因此你不必显式地添加 `Query`，你可以这样写：

```text
q: str | None = None
```

比如：

```python
from typing import Annotated

from fastapi import Body, FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

class User(BaseModel):
    username: str
    full_name: str | None = None

@app.put("/items/{item_id}")
async def update_item(
    *,
    item_id: int,
    item: Item,
    user: User,
    importance: Annotated[int, Body(gt=0)],
    q: str | None = None,
):
    results = {"item_id": item_id, "item": item, "user": user, "importance": importance}
    if q:
        results.update({"q": q})
    return results
```

> **注意**
>
> `Body` 同样具有与 `Query`、`Path` 以及其他后面将看到的类完全相同的额外校验和元数据参数。

### 嵌入单个请求体参数

假设你只有一个来自 Pydantic 模型 `Item` 的请求体参数 `item`。

默认情况下，**FastAPI** 将直接期望这样的请求体。

但是，如果你希望它期望一个拥有 `item` 键并在值中包含模型内容的 JSON，就像在声明额外的请求体参数时所做的那样，则可以使用一个特殊的 `Body` 参数 `embed`：

```text
item: Annotated[Item, Body(embed=True)]
```

比如：

```python
from typing import Annotated

from fastapi import Body, FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Annotated[Item, Body(embed=True)]):
    results = {"item_id": item_id, "item": item}
    return results
```

在这种情况下，**FastAPI** 将期望像这样的请求体：

```json
{
    "item": {
        "name": "Foo",
        "description": "The pretender",
        "price": 42.0,
        "tax": 3.2
    }
}
```

而不是：

```json
{
    "name": "Foo",
    "description": "The pretender",
    "price": 42.0,
    "tax": 3.2
}
```

### 总结

你可以添加多个请求体参数到*路径操作函数*中，即使一个请求只能有一个请求体。

但是 **FastAPI** 会处理它，在函数中为你提供正确的数据，并在*路径操作*中校验并记录正确的模式。

你还可以声明将作为请求体的一部分所接收的单一值。

你还可以指示 **FastAPI** 在仅声明了一个请求体参数的情况下，将原本的请求体嵌入到一个键中。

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

- [ ] 能预判单/多模型参数的请求体结构
- [ ] 会用 Body() 接收标量并校验
- [ ] 知道加参数会改变请求体结构的连带影响
