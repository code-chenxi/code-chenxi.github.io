---
title: "请求体 ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 6
slug: stage1-detail-04-body
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/body/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 04-body</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/body/">https://fastapi.tiangolo.com/tutorial/body/</a></small>

POST/PUT 传结构化 JSON 数据时，把数据形状声明成 Pydantic `BaseModel`，函数参数标这个模型，FastAPI 自动解析+校验+转成对象。

## 本节目标

- 能声明 BaseModel 并在 POST 接口接收
- 知道必填/可选字段的判定与 422 结构
- 会用 model_dump / exclude_unset
- 能说清三类参数的自动分拣规则

## 核心要点速览

- **请求体 = BaseModel 子类**：字段即 JSON 的键，类型注解即校验规则；参数标模型类型就自动从请求体取数。
- **字段无默认值 = 必填，缺失或类型不对返回 422**，detail 精确到字段名，函数不执行。
- **字段有默认值 = 可选**：`description: str | None = None` 不传就是 None。
- **拿到的是模型对象不是 dict**：用 `req.text` 属性访问；要转回 dict 用 `req.model_dump()`，排除未传字段用 `model_dump(exclude_unset=True)`。
- **请求体与路径/查询参数可同接口共存**：PUT /sessions/{id}?notify=true + JSON 体，FastAPI 自动分拣。
- **数字字段传字符串数字会被转换**（如 price 传 "9.9" 转 float），这是 Pydantic 的宽松模式；要严格拒绝需另配。
- **和 Spring 对照**：BaseModel ≈ DTO 类，参数标模型 ≈ `@RequestBody`，校验失败 422 ≈ `@Valid` 失败的 400（状态码不同）。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/body/)。增补内容单独标注，不与官方混排。

当你需要从客户端（比如浏览器）向你的 API 发送数据时，会把它作为**请求体**发送。

**请求体**是客户端发送给你的 API 的数据。**响应体**是你的 API 发送给客户端的数据。

你的 API 几乎总是需要发送**响应体**。但客户端不一定总是要发送**请求体**，有时它们只请求某个路径，可能带一些查询参数，但不会发送请求体。

使用 [Pydantic](https://pydantic.dev/docs/) 模型来声明**请求体**，能充分利用它的功能和优点。

> **注意**
>
> 发送数据应使用以下之一：`POST`（最常见）、`PUT`、`DELETE` 或 `PATCH`。
>
> 规范中没有定义用 `GET` 请求发送请求体的行为，但 FastAPI 仍支持这种方式，只用于非常复杂/极端的用例。
>
> 由于不推荐，在使用 `GET` 时，Swagger UI 的交互式文档不会显示请求体的文档，而且中间的代理可能也不支持它。

### 导入 Pydantic 的 `BaseModel`

首先，你需要从 `pydantic` 中导入 `BaseModel`：

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

app = FastAPI()

@app.post("/items/")
async def create_item(item: Item):
    return item
```

### 创建数据模型

然后，把数据模型声明为继承 `BaseModel` 的类。

使用 Python 标准类型声明所有属性：

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

app = FastAPI()

@app.post("/items/")
async def create_item(item: Item):
    return item
```

与声明查询参数一样，包含默认值的模型属性是可选的，否则就是必选的。把默认值设为 `None` 可使其变为可选。

例如，上述模型声明如下 JSON "`object`"（即 Python `dict`）：

```json
{
    "name": "Foo",
    "description": "An optional description",
    "price": 45.2,
    "tax": 3.5
}
```

...由于 `description` 和 `tax` 是可选的（默认值为 `None`），下面的 JSON "`object`" 也有效：

```json
{
    "name": "Foo",
    "price": 45.2
}
```

### 声明为参数

使用与声明路径和查询参数相同的方式，把它添加至*路径操作*：

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

app = FastAPI()

@app.post("/items/")
async def create_item(item: Item):
    return item
```

...并把其类型声明为你创建的模型 `Item`。

### 结果

仅使用这些 Python 类型声明，**FastAPI** 就可以：

- 以 JSON 形式读取请求体。
- （在必要时）把请求体转换为对应的类型。
- 校验数据。
  - 数据无效时返回清晰的错误信息，并指出错误数据的确切位置和内容。
- 把接收的数据赋值给参数 `item`。
  - 因为你把函数中的参数类型声明为 `Item`，所以还能获得所有属性及其类型的编辑器支持（补全等）。
- 为你的模型生成 [JSON Schema](https://json-schema.org) 定义，如果对你的项目有意义，还可以在其他地方使用它们。
- 这些 schema 会成为生成的 OpenAPI Schema 的一部分，并被自动文档的 UIs 使用。

### 自动文档

你的模型的 JSON Schema 会成为生成的 OpenAPI Schema 的一部分，并显示在交互式 API 文档中：

![官方示意图](/post-images/fastapi-official/04-body-image01.png)

并且，还会用于需要它们的每个*路径操作*的 API 文档中：

![官方示意图](/post-images/fastapi-official/04-body-image02.png)

### 编辑器支持

在编辑器中，函数内部你会在各处得到类型提示与补全（如果接收的不是 Pydantic 模型，而是 `dict`，就不会有这样的支持）：

![官方示意图](/post-images/fastapi-official/04-body-image03.png)

还支持检查错误的类型操作：

![官方示意图](/post-images/fastapi-official/04-body-image04.png)

这并非偶然，整个框架都是围绕这种设计构建的。

并且在设计阶段、实现之前就进行了全面测试，以确保它能在所有编辑器中正常工作。

我们甚至对 Pydantic 本身做了一些改动以支持这些功能。

上面的截图来自 [Visual Studio Code](https://code.visualstudio.com)。

但使用 [PyCharm](https://www.jetbrains.com/pycharm/) 和大多数其他 Python 编辑器，你也会获得相同的编辑器支持：

![官方示意图](/post-images/fastapi-official/04-body-image05.png)

> **提示**
>
> 如果你使用 [PyCharm](https://www.jetbrains.com/pycharm/) 作为编辑器，可以使用 [Pydantic PyCharm 插件](https://github.com/koxudaxi/pydantic-pycharm-plugin/)。
>
> 它能改进对 Pydantic 模型的编辑器支持，包括：
>
> - 自动补全
> - 类型检查
> - 代码重构
> - 查找
> - 代码审查

### 使用模型

在函数内部直接访问模型对象的所有属性：

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

app = FastAPI()

@app.post("/items/")
async def create_item(item: Item):
    item_dict = item.model_dump()
    if item.tax is not None:
        price_with_tax = item.price + item.tax
        item_dict.update({"price_with_tax": price_with_tax})
    return item_dict
```

### 请求体 + 路径参数

可以同时声明路径参数和请求体。

**FastAPI** 能识别与**路径参数**匹配的函数参数应该**从路径中获取**，而声明为 Pydantic 模型的函数参数应该**从请求体中获取**。

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

app = FastAPI()

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item):
    return {"item_id": item_id, **item.model_dump()}
```

### 请求体 + 路径 + 查询参数

也可以同时声明**请求体**、**路径**和**查询**参数。

**FastAPI** 会分别识别它们，并从正确的位置获取数据。

```python
from fastapi import FastAPI
from pydantic import BaseModel

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

app = FastAPI()

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item, q: str | None = None):
    result = {"item_id": item_id, **item.model_dump()}
    if q:
        result.update({"q": q})
    return result
```

函数参数按如下规则进行识别：

- 如果该参数也在**路径**中声明了，它就是路径参数。
- 如果该参数是（`int`、`float`、`str`、`bool` 等）**单一类型**，它会被当作**查询**参数。
- 如果该参数的类型声明为 **Pydantic 模型**，它会被当作请求**体**。

> **注意**
>
> FastAPI 会根据默认值 `= None` 知道 `q` 的值不是必填的。
>
> `str | None` 并不是 FastAPI 用来判断是否必填的依据；是否必填由是否有默认值 `= None` 决定。
>
> 但添加这些类型注解可以让你的编辑器提供更好的支持并检测错误。

### 不使用 Pydantic

即便不使用 Pydantic 模型也能使用 **Body** 参数。详见[请求体 - 多参数：请求体中的单值](https://fastapi.tiangolo.com/zh/tutorial/body-multiple-params/#singular-values-in-body)。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from pydantic import BaseModel<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class AgentRequest(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;text: str<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">temperature: float = 0.7</span><br>
<br>
@app.post(&quot;/agent&quot;)<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">def agent(req: AgentRequest):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;text&quot;: req.text, &quot;temperature&quot;: req.temperature}
</div>

## 项目对照（agent-starter）（增补）

- app.py 的 AgentRequest 就是这一节的标准用法：text 必填、Field 限长、validator 去空白。
- ToolCall 模型校验 mock_llm 的输出，说明 BaseModel 不只校验 HTTP 请求，任何 dict 都能 model_validate。
- 以后加 temperature、max_tokens 等生成参数，就往 AgentRequest 加带默认值的字段，老调用方不受影响。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 请求体缺必填字段返回什么？
   <details><summary>看答案</summary>
   422，detail 指出缺哪个字段，函数不执行。
   </details>
2. 模型对象怎么转 dict 且只含调用方传过的字段？
   <details><summary>看答案</summary>
   req.model_dump(exclude_unset=True)。
   </details>
3. price: float 传 "9.9" 字符串会怎样？
   <details><summary>看答案</summary>
   被 Pydantic 转换为 9.9 通过校验（宽松模式）。
   </details>

## 总结

- **请求体 = BaseModel 子类**：字段即 JSON 的键，类型注解即校验规则。
- **字段无默认值 = 必填，缺失或类型不对返回 422**，detail 精确到字段名，函数不执行。
- **字段有默认值 = 可选**：`description: str | None = None` 不传就是 None。

- [ ] 能声明 BaseModel 并在 POST 接口接收
- [ ] 知道必填/可选字段的判定与 422 结构
- [ ] 会用 model_dump / exclude_unset
- [ ] 能说清三类参数的自动分拣规则
