---
title: "路径操作配置"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 27
slug: stage1-detail-25-path-operation-configuration
summary: "会用 tags/summary/description/response_description 写可读的接口文档。理解 deprecated 与 include_in_schema 的作用与边界。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 25-path-operation-configuration</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/path-operation-configuration/">https://fastapi.tiangolo.com/tutorial/path-operation-configuration/</a></small>

## 本节目标

- 会用 tags/summary/description/response_description 写可读的接口文档。
- 理解 deprecated 与 include_in_schema 的作用与边界。
- 知道 operation_id 对生成客户端的意义。

<details>
<summary>核心要点速览</summary>

- `tags=["tasks"]`：文档里按组折叠，接口多了靠它找；一个接口可挂多个 tag。
- `summary` 是短标题，`description` 是长说明；不写 summary 时默认由函数名生成，往往是英文蛇形，不好看。
- 函数 docstring 会自动成为 description；显式写了 `description=` 时以显式为准，二选一别两处维护。
- `response_description` 说明成功响应是什么，与 `response_model` 的结构说明互补。
- `deprecated=True`：文档标灰提示弃用，**接口仍可调用**，迁移期给调用方留缓冲。
- `include_in_schema=False`：接口存在但不进文档，内部/调试接口常用；注意它只是不展示，不是鉴权。
- `operation_id`：生成客户端代码时的方法名，默认自动生成，跨语言对接时显式指定更稳。
- 这些配置只影响文档与生成代码，不改变接口行为；改配置不用改实现。
- 文档质量就是对接效率：summary 写人话、description 写清边界与错误情况，比事后补 wiki 可靠。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/path-operation-configuration/)。增补内容单独标注，不与官方混排。

*路径操作装饰器*支持多种配置参数。

> **警告**
>
> 注意：以下参数应直接传递给*路径操作装饰器*，不能传递给*路径操作函数*。

### 响应状态码

可以在*路径操作*的响应中定义（HTTP）`status_code`。

可以直接传递 `int` 代码，比如 `404`。

如果记不住数字码的含义，也可以用 `status` 的快捷常量：

```python
from fastapi import FastAPI, status
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None
    tags: set[str] = set()

@app.post("/items/", status_code=status.HTTP_201_CREATED)
async def create_item(item: Item) -> Item:
    return item
```

该状态码会用于响应中，并会被添加到 OpenAPI 概图。

> **技术细节**
>
> 也可以使用 `from starlette import status` 导入状态码。
>
> **FastAPI** 提供的 `fastapi.status` 与 `starlette.status` 相同，方便你作为开发者使用。实际上它直接来自 Starlette。

### 标签

可以通过传入由 `str` 组成的 `list`（通常只有一个 `str`）的参数 `tags`，为*路径操作*添加标签：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None
    tags: set[str] = set()

@app.post("/items/", tags=["items"])
async def create_item(item: Item) -> Item:
    return item

@app.get("/items/", tags=["items"])
async def read_items():
    return [{"name": "Foo", "price": 42}]

@app.get("/users/", tags=["users"])
async def read_users():
    return [{"username": "johndoe"}]
```

OpenAPI 概图会自动添加标签，供 API 文档接口使用：

![官方示意图](/post-images/fastapi-official/25-path-operation-configuration-image01.png)

#### 使用 Enum 的标签

如果你的应用很大，可能会积累出很多标签，你会希望确保相关的*路径操作*始终使用相同的标签。

这种情况下，把标签存放在 `Enum` 中会更合适。

**FastAPI** 对此的支持与使用普通字符串相同：

```python
from enum import Enum

from fastapi import FastAPI

app = FastAPI()

class Tags(Enum):
    items = "items"
    users = "users"

@app.get("/items/", tags=[Tags.items])
async def get_items():
    return ["Portal gun", "Plumbus"]

@app.get("/users/", tags=[Tags.users])
async def read_users():
    return ["Rick", "Morty"]
```

### 摘要和描述

可以添加 `summary` 和 `description`：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None
    tags: set[str] = set()

@app.post(
    "/items/",
    summary="Create an item",
    description="Create an item with all the information, name, description, price, tax and a set of unique tags",
)
async def create_item(item: Item) -> Item:
    return item
```

### 从 docstring 获取描述

描述内容比较长且占用多行时，可以在函数的 文档字符串 中声明*路径操作*的描述，**FastAPI** 会从中读取。

文档字符串支持 [Markdown](https://en.wikipedia.org/wiki/Markdown)，能正确解析和显示 Markdown 的内容，但要注意文档字符串的缩进。

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None
    tags: set[str] = set()

@app.post("/items/", summary="Create an item")
async def create_item(item: Item) -> Item:
    """
    Create an item with all the information:

    - **name**: each item must have a name
    - **description**: a long description
    - **price**: required
    - **tax**: if the item doesn't have tax, you can omit this
    - **tags**: a set of unique tag strings for this item
    """
    return item
```

它会在交互式文档中使用：

![官方示意图](/post-images/fastapi-official/25-path-operation-configuration-image02.png)

### 响应描述

`response_description` 参数用于定义响应的描述说明：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None
    tags: set[str] = set()

@app.post(
    "/items/",
    summary="Create an item",
    response_description="The created item",
)
async def create_item(item: Item) -> Item:
    """
    Create an item with all the information:

    - **name**: each item must have a name
    - **description**: a long description
    - **price**: required
    - **tax**: if the item doesn't have tax, you can omit this
    - **tags**: a set of unique tag strings for this item
    """
    return item
```

> **注意**
>
> 注意，`response_description` 只用于描述响应，`description` 一般则用于描述*路径操作*。

> **提示**
>
> OpenAPI 规定每个*路径操作*都要有响应描述。
>
> 如果没有定义响应描述，**FastAPI** 则自动生成内容为 "Successful response" 的响应描述。

![官方示意图](/post-images/fastapi-official/25-path-operation-configuration-image03.png)

### 弃用*路径操作*

如果需要把*路径操作*标记为弃用，但不删除它，可以传入 `deprecated` 参数：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/", tags=["items"])
async def read_items():
    return [{"name": "Foo", "price": 42}]

@app.get("/users/", tags=["users"])
async def read_users():
    return [{"username": "johndoe"}]

@app.get("/elements/", tags=["items"], deprecated=True)
async def read_elements():
    return [{"item_id": "Foo"}]
```

API 文档会把该路径操作标记为弃用：

![官方示意图](/post-images/fastapi-official/25-path-operation-configuration-image04.png)

下图显示了正常*路径操作*与弃用*路径操作* 的区别：

![官方示意图](/post-images/fastapi-official/25-path-operation-configuration-image05.png)

### 小结

通过传递参数给*路径操作装饰器*，即可轻松地配置*路径操作*、添加元数据。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.get(&quot;/tasks/{task_id}&quot;, response_model=TaskOut, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">tags=[&quot;tasks&quot;]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">summary=&quot;按 id 查任务&quot;</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;description=&quot;返回单个任务详情，不存在时 404。&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;response_description=&quot;查到的任务对象&quot;)<br>
def get_task(task_id: int):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;id&quot;: task_id, &quot;title&quot;: &quot;写周报&quot;}<br>
<br>
@app.get(&quot;/old-tasks&quot;, <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">deprecated=True</span>, summary=&quot;旧版列表（已弃用）&quot;)<br>
def old_tasks():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return []
</div>

## 项目对照（agent-starter）（增补）

- 给 `/health`、`/agent` 补 tags 与中文 summary/description，`/docs` 打开即可演示与自测。
- 接口增长后按域分组：agent（对话）、tools（工具清单）、sessions（会话）、admin（管理）；admin 组接口考虑隐藏或加鉴权。
- 旧接口迁移先 deprecated 后删除，summary 里写明替代路径。
- 文档写清错误情况：`/agent` 的 description 应列明三类 422 的 code（24 节），调用方照文档写分支。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/path-operation-configuration/

## 总结

- `tags=["tasks"]`：文档里按组折叠，接口多了靠它找。
- `summary` 是短标题，`description` 是长说明。
- 函数 docstring 会自动成为 description。

- [ ] 能写出带 tags/summary/description 的接口并在 /docs 里核对效果。
- [ ] 能说清 deprecated 与 include_in_schema 的区别及各自边界。
- [ ] 知道 operation_id 何时需要显式指定。
- [ ] 运行示例，确认 openapi.json 相关断言通过。
