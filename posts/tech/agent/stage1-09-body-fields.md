---
title: "请求体字段 Field ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 9
slug: stage1-09-body-fields
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/body-fields/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 09-body-fields</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/body-fields/">https://fastapi.tiangolo.com/tutorial/body-fields/</a></small>

## 本节目标

- 会用 `Field` 给模型字段声明校验与描述
- 知道 `Field` 与 `Query`/`Path`/`Body` 的参数相同
- 会用 `json_schema_extra` 给字段添加额外 Schema 信息
- 知道可变默认值用 `default_factory`

<details>
<summary>核心要点速览</summary>

- **`Field(default, ...)` 第一个参数是默认值**；必填字段用 `Field(...)`（省略号表示必填）或干脆不写 Field。
- **字符串约束**：`Field(min_length=1, max_length=500)`；数值约束 gt/ge/lt/le 与 Path/Query 完全一致。
- **`description` 进文档**：写清字段含义、单位、取值说明，/docs 自动展示，是给调用方的说明书。
- **`examples` 给示例值**：`Field(examples=['calc 12*8+5'])`，文档里可一键填充试调。
- **可变默认值用 `default_factory`**：`Field(default_factory=dict/list)`，避免多实例共享同一对象（app.py 的 ToolCall.args 就是）。
- **别名 alias**：JSON 键想用 `user-name` 或驼峰时 `Field(alias='userName')`，配 populate_by_name 允许两种写法。
- **deprecated=True** 标记字段弃用；**exclude** 等序列化选项也在 Field 里控制。
- **Field 与 Query/Path 同构**：学会一套约束参数名，三处通用，这是 FastAPI 声明式校验的核心设计。

</details>

与在*路径操作函数*中使用 `Query`、`Path` 、`Body` 声明校验与元数据的方式一样，可以使用 Pydantic 的 `Field` 在 Pydantic 模型内部声明校验和元数据。

## 导入 `Field`

首先，从 Pydantic 中导入 `Field`：

```python
from typing import Annotated

from fastapi import Body, FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = Field(
        default=None, title="The description of the item", max_length=300
    )
    price: float = Field(gt=0, description="The price must be greater than zero")
    tax: float | None = None

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Annotated[Item, Body(embed=True)]):
    results = {"item_id": item_id, "item": item}
    return results
```

> **警告**
>
> 注意，与从 `fastapi` 导入 `Query`，`Path`、`Body` 不同，要直接从 `pydantic` 导入 `Field` 。

## 声明模型属性

然后，使用 `Field` 定义模型的属性：

```python
from typing import Annotated

from fastapi import Body, FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = Field(
        default=None, title="The description of the item", max_length=300
    )
    price: float = Field(gt=0, description="The price must be greater than zero")
    tax: float | None = None

@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Annotated[Item, Body(embed=True)]):
    results = {"item_id": item_id, "item": item}
    return results
```

`Field` 的工作方式和 `Query`、`Path`、`Body` 相同，参数也相同。

> **技术细节**
>
> 实际上，`Query`、`Path` 以及你接下来会看到的其它对象，会创建公共 `Param` 类的子类的对象，而 `Param` 本身是 Pydantic 中 `FieldInfo` 的子类。
>
> Pydantic 的 `Field` 返回也是 `FieldInfo` 的类实例。
>
> `Body` 直接返回的也是 `FieldInfo` 的子类的对象。后文还会介绍一些 `Body` 的子类。
>
> 注意，从 `fastapi` 导入的 `Query`、`Path` 等对象实际上都是返回特殊类的函数。

> **提示**
>
> 注意，模型属性的类型、默认值及 `Field` 的代码结构与*路径操作函数*的参数相同，只不过是用 `Field` 替换了`Path`、`Query`、`Body`。

## 添加更多信息

可以在 `Field`、`Query`、`Body` 等对象里使用 `json_schema_extra` 声明更多信息，并且生成的 JSON Schema 中也会集成这些信息。

*声明示例*一章中将详细介绍添加更多信息的知识。

> **警告**
>
> 在 `json_schema_extra` 中传递的额外键也会出现在你的应用生成的 OpenAPI 架构中。
> 由于这些键不一定属于 OpenAPI 规范的一部分，某些 OpenAPI 工具（例如 [OpenAPI 验证器](https://validator.swagger.io/)）可能无法处理你生成的架构。

## 小结

Pydantic 的 `Field` 可以为模型属性声明更多校验和元数据。

还可以使用 `json_schema_extra` 传递额外的 JSON Schema 元数据。

## 总结

- **`Field(default, ...)` 第一个参数是默认值**
- **字符串约束**：`Field(min_length=1, max_length=500)`。
- **`description` 进文档**：写清字段含义、单位、取值说明，/docs 自动展示，是给调用方的说明书。

- [ ] 能用 Field 写约束+描述+示例
- [ ] 知道必填的三种写法
- [ ] 会用 default_factory 处理可变默认值
- [ ] 知道 alias 与 populate_by_name 的配合
