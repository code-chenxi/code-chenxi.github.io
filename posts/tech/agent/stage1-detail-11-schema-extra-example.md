---
title: "Schema 示例数据"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 13
slug: stage1-detail-11-schema-extra-example
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/schema-extra-example/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 11-schema-extra-example</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/schema-extra-example/">https://fastapi.tiangolo.com/tutorial/schema-extra-example/</a></small>

给模型和参数配示例数据，/docs 里就能一键填充试调，调用方照着改。示例分三层：字段级、模型级、参数级。

## 本节目标

- 能给模型配完整请求体示例
- 知道三层示例的区别与取舍
- 知道示例不校验但必须自洽合法

## 核心要点速览

- **字段级示例**：`Field(examples=['calc 1+1'])`，单个字段的示例值（第9节已见）。
- **模型级示例**：`model_config = ConfigDict(json_schema_extra={'examples': [{...完整对象...}]})`，给整个请求体一个可填充的样例。
- **参数级多示例**：Query/Body 的 `openapi_examples` 可给多个带名字和说明的示例，如「正常请求」「带温度」两套。
- **示例只进文档不参与校验**：示例写错类型也不会让接口报错，但会误导调用方，要保证示例本身合法。
- **示例即活文档**：给 /agent 配一个 calc 示例，别人打开 /docs 点 Try it out 就能跑通，比写十行说明强。
- **敏感数据别进示例**：示例会出现在公开的 openapi.json 里，不要放真密钥、真用户数据。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/schema-extra-example/)。增补内容单独标注，不与官方混排。

你可以为你的应用将接收的数据声明示例。

这里有几种实现方式。

### Pydantic 模型中的额外 JSON Schema 数据

你可以为一个 Pydantic 模型声明 `examples`，它们会被添加到生成的 JSON Schema 中。

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "name": "Foo",
                    "description": "A very nice Item",
                    "price": 35.4,
                    "tax": 3.2,
                }
            ]
        }
    }

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item):
    results = {"item_id": item_id, "item": item}
    return results
```

这些额外信息会原样添加到该模型输出的 **JSON Schema** 中，并会在 API 文档中使用。

你可以使用属性 `model_config`，它接收一个 `dict`，详见 [Pydantic 文档：配置](https://pydantic.dev/docs/validation/latest/api/pydantic/config/)。

你可以设置 `"json_schema_extra"`，其值为一个 `dict`，包含你希望出现在生成 JSON Schema 中的任意附加数据，包括 `examples`。

> **提示**
>
> 你也可以用同样的技巧扩展 JSON Schema，添加你自己的自定义额外信息。
>
> 例如，你可以用它为前端用户界面添加元数据等。

> **注意**
>
> OpenAPI 3.1.0（自 FastAPI 0.99.0 起使用）增加了对 `examples` 的支持，它是 **JSON Schema** 标准的一部分。
>
> 在此之前，只支持使用单个示例的关键字 `example`。OpenAPI 3.1.0 仍然支持它，但它已被弃用，并不属于 JSON Schema 标准。因此，建议你把 `example` 迁移到 `examples`。🤓
>
> 你可以在本页末尾阅读更多内容。

### `Field` 的附加参数

在 Pydantic 模型中使用 `Field()` 时，你也可以声明额外的 `examples`：

```python
from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class Item(BaseModel):
    name: str = Field(examples=["Foo"])
    description: str | None = Field(default=None, examples=["A very nice Item"])
    price: float = Field(examples=[35.4])
    tax: float | None = Field(default=None, examples=[3.2])

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item):
    results = {"item_id": item_id, "item": item}
    return results
```

### JSON Schema 中的 `examples` - OpenAPI

在以下任意场景中使用：

- `Path()`
- `Query()`
- `Header()`
- `Cookie()`
- `Body()`
- `Form()`
- `File()`

你也可以声明一组 `examples`，这些带有附加信息的示例将被添加到它们在 **OpenAPI** 中的 **JSON Schema** 里。

#### 带有 `examples` 的 `Body`

这里我们向 `Body()` 传入 `examples`，其中包含一个期望的数据示例：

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
async def update_item(
    item_id: int,
    item: Annotated[
        Item,
        Body(
            examples=[
                {
                    "name": "Foo",
                    "description": "A very nice Item",
                    "price": 35.4,
                    "tax": 3.2,
                }
            ],
        ),
    ],
):
    results = {"item_id": item_id, "item": item}
    return results
```

#### 文档 UI 中的示例

使用上述任一方法，在 `/docs` 中看起来会是这样：

![官方示意图](/post-images/fastapi-official/11-schema-extra-example-image01.png)

#### 带有多个 `examples` 的 `Body`

当然，你也可以传入多个 `examples`：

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
async def update_item(
    *,
    item_id: int,
    item: Annotated[
        Item,
        Body(
            examples=[
                {
                    "name": "Foo",
                    "description": "A very nice Item",
                    "price": 35.4,
                    "tax": 3.2,
                },
                {
                    "name": "Bar",
                    "price": "35.4",
                },
                {
                    "name": "Baz",
                    "price": "thirty five point four",
                },
            ],
        ),
    ],
):
    results = {"item_id": item_id, "item": item}
    return results
```

这样做时，这些示例会成为该请求体数据内部 **JSON Schema** 的一部分。

不过，在撰写本文时，用于展示文档 UI 的 Swagger UI 并不支持显示 **JSON Schema** 中数据的多个示例。但请继续阅读，下面有一种变通方法。

#### OpenAPI 特定的 `examples`

在 **JSON Schema** 支持 `examples` 之前，OpenAPI 就已支持一个同名但不同的字段 `examples`。

这个 **OpenAPI 特定的** `examples` 位于 OpenAPI 规范的另一处。它放在**每个*路径操作*的详细信息**中，而不是每个 JSON Schema 里。

而 Swagger UI 早就支持这个特定的 `examples` 字段。因此，你可以用它在文档 UI 中**展示**不同的**示例**。

这个 OpenAPI 特定字段 `examples` 的结构是一个包含**多个示例**的 `dict`（而不是一个 `list`），每个示例都包含会被添加到 **OpenAPI** 的额外信息。

这不放在 OpenAPI 内部包含的各个 JSON Schema 里，而是直接放在*路径操作*上。

#### 使用 `openapi_examples` 参数

你可以在 FastAPI 中通过参数 `openapi_examples` 来声明这个 OpenAPI 特定的 `examples`，适用于：

- `Path()`
- `Query()`
- `Header()`
- `Cookie()`
- `Body()`
- `Form()`
- `File()`

这个 `dict` 的键用于标识每个示例，每个值是另一个 `dict`。

`examples` 中每个具体示例的 `dict` 可以包含：

- `summary`：该示例的简短描述。
- `description`：较长描述，可以包含 Markdown 文本。
- `value`：实际展示的示例，例如一个 `dict`。
- `externalValue`：`value` 的替代项，指向该示例的 URL。不过它的工具支持度可能不如 `value`。

你可以这样使用：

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
async def update_item(
    *,
    item_id: int,
    item: Annotated[
        Item,
        Body(
            openapi_examples={
                "normal": {
                    "summary": "A normal example",
                    "description": "A **normal** item works correctly.",
                    "value": {
                        "name": "Foo",
                        "description": "A very nice Item",
                        "price": 35.4,
                        "tax": 3.2,
                    },
                },
                "converted": {
                    "summary": "An example with converted data",
                    "description": "FastAPI can convert price `strings` to actual `numbers` automatically",
                    "value": {
                        "name": "Bar",
                        "price": "35.4",
                    },
                },
                "invalid": {
                    "summary": "Invalid data is rejected with an error",
                    "value": {
                        "name": "Baz",
                        "price": "thirty five point four",
                    },
                },
            },
        ),
    ],
):
    results = {"item_id": item_id, "item": item}
    return results
```

#### 文档 UI 中的 OpenAPI 示例

当把 `openapi_examples` 添加到 `Body()` 后，`/docs` 会如下所示：

![官方示意图](/post-images/fastapi-official/11-schema-extra-example-image02.png)

### 技术细节

> **提示**
>
> 如果你已经在使用 **FastAPI** 版本 **0.99.0 或更高版本**，你大概率可以**跳过**这些细节。
>
> 它们对更早版本（OpenAPI 3.1.0 尚不可用之前）更相关。
>
> 你可以把这当作一堂简短的 OpenAPI 和 JSON Schema **历史课**。🤓

> **警告**
>
> 以下是关于 **JSON Schema** 和 **OpenAPI** 标准的非常技术性的细节。
>
> 如果上面的思路对你已经足够可用，你可能不需要这些细节，可以直接跳过。

在 OpenAPI 3.1.0 之前，OpenAPI 使用的是一个更旧且经过修改的 **JSON Schema** 版本。

当时 JSON Schema 没有 `examples`，所以 OpenAPI 在它修改过的版本中添加了自己的 `example` 字段。

OpenAPI 还在规范的其他部分添加了 `example` 和 `examples` 字段：

- [`Parameter Object`（规范中）](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/3.1.0.md#parameter-object)，被 FastAPI 的以下内容使用：
  - `Path()`
  - `Query()`
  - `Header()`
  - `Cookie()`
- [`Request Body Object` 中的 `content` 字段里的 `Media Type Object`（规范中）](https://github.com/OAI/OpenAPI-Specification/blob/main/versions/3.1.0.md#media-type-object)，被 FastAPI 的以下内容使用：
  - `Body()`
  - `File()`
  - `Form()`

> **注意**
>
> 这个旧的、OpenAPI 特定的 `examples` 参数，自 FastAPI `0.103.0` 起改名为 `openapi_examples`。

#### JSON Schema 的 `examples` 字段

后来，JSON Schema 在新版本的规范中添加了 [`examples`](https://json-schema.org/draft/2019-09/json-schema-validation.html#rfc.section.9.5) 字段。

随后新的 OpenAPI 3.1.0 基于最新版本（JSON Schema 2020-12），其中包含了这个新的 `examples` 字段。

现在，这个新的 `examples` 字段优先于旧的单个（且自定义的）`example` 字段，后者已被弃用。

在 JSON Schema 中，这个新的 `examples` 字段**只是一个由示例组成的 `list`**，而不是像上面提到的 OpenAPI 其他位置那样带有额外元数据的 `dict`。

> **注意**
>
> 即使在 OpenAPI 3.1.0 发布、并与 JSON Schema 有了这种更简单的集成之后，有一段时间里，提供自动文档的 Swagger UI 并不支持 OpenAPI 3.1.0（它自 5.0.0 版本起已支持 🎉）。
>
> 因此，FastAPI 0.99.0 之前的版本仍然使用低于 3.1.0 的 OpenAPI 版本。

#### Pydantic 与 FastAPI 的 `examples`

当你在 Pydantic 模型中添加 `examples`，通过 `schema_extra` 或 `Field(examples=["something"])`，这些示例会被添加到该 Pydantic 模型的 **JSON Schema** 中。

这个 Pydantic 模型的 **JSON Schema** 会被包含到你的 API 的 **OpenAPI** 中，然后在文档 UI 中使用。

在 FastAPI 0.99.0 之前的版本（0.99.0 及以上使用更新的 OpenAPI 3.1.0），当你在其他工具（`Query()`、`Body()` 等）中使用 `example` 或 `examples` 时，这些示例不会被添加到描述该数据的 JSON Schema 中（甚至不会添加到 OpenAPI 自己的 JSON Schema 版本中），而是会直接添加到 OpenAPI 的*路径操作*声明中（在 OpenAPI 使用 JSON Schema 的部分之外）。

但现在 FastAPI 0.99.0 及以上使用 OpenAPI 3.1.0（其使用 JSON Schema 2020-12）以及 Swagger UI 5.0.0 及以上后，一切更加一致，示例会包含在 JSON Schema 中。

#### Swagger UI 与 OpenAPI 特定的 `examples`

由于截至 2023-08-26，Swagger UI 不支持多个 JSON Schema 示例，用户无法在文档中展示多个示例。

为了解决这个问题，FastAPI `0.103.0` **增加了支持**，可以通过新参数 `openapi_examples` 声明同样的旧式 **OpenAPI 特定的** `examples` 字段。🤓

#### 总结

我曾经说我不太喜欢历史... 结果现在在这儿上“技术史”课。😅

简而言之，**升级到 FastAPI 0.99.0 或更高版本**，一切会更**简单、一致、直观**，你也不必了解这些历史细节。😎

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from pydantic import BaseModel, ConfigDict, Field<br>
<br>
class AgentRequest(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;model_config = <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">ConfigDict(json_schema_extra={&quot;examples&quot;: [{&quot;text&quot;: &quot;calc 12*8+5&quot;, &quot;temperature&quot;: 0.7}]})</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">text: str = Field(min_length=1, max_length=500)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">temperature: float = Field(0.7, ge=0, le=2)</span>
</div>

## 项目对照（agent-starter）（增补）

- 给 AgentRequest 配 calc 示例后，/docs 试调零门槛，演示项目时直接点。
- 以后工具参数模型各配一个示例，等于给每个工具写了最小用法说明。
- 示例数据用假数据：text 用 calc 表达式，别把真实对话粘进去。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 模型级示例写在哪？
   <details><summary>看答案</summary>
   model_config 的 json_schema_extra={'examples': [完整对象]}。
   </details>
2. 示例数据参与校验吗？
   <details><summary>看答案</summary>
   不参与，只进文档；但应保证示例本身合法。
   </details>
3. 多个带说明的示例用什么？
   <details><summary>看答案</summary>
   参数的 openapi_examples，可命名并加 summary/description。
   </details>

## 总结

- **字段级示例**：`Field(examples=['calc 1+1'])`，单个字段的示例值（第9节已见）。
- **模型级示例**：`model_config = ConfigDict(json_schema_extra={'examples': [{...完整对象...}]})`，给整个请求体一个可填充的样例。
- **参数级多示例**：Query/Body 的 `openapi_examples` 可给多个带名字和说明的示例，如「正常请求」「带温度」两套。

- [ ] 能给模型配完整请求体示例
- [ ] 知道三层示例的区别与取舍
- [ ] 知道示例不校验但必须自洽合法
