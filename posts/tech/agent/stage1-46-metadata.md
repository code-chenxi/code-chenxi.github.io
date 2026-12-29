---
title: "元数据与文档地址：把 API 文档做专业"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段 1 教程-用户指南
seriesOrder: 48
slug: stage1-46-metadata
summary: "FastAPI(...) 的参数决定 OpenAPI 文档的门面：标题、描述、版本、联系方式，以及 /docs、/redoc、/openapi.json 三个地址的开关。文档是给调用方看的合同，元数据写全能省大量沟通；"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 46-metadata</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/metadata/">https://fastapi.tiangolo.com/tutorial/metadata/</a></small>

## 本节目标

- 会配 FastAPI 构造参数（title/description/version）
- 知道 /docs、/redoc、/openapi.json 三个地址
- 会用 openapi_tags 给分组写说明

<details>
<summary>核心要点速览</summary>

- **title/version 必写**：`FastAPI(title="Agent API", version="0.1.0")`，显示在文档页顶部并写入 OpenAPI 的 info 段。
- **description 支持 Markdown**：长描述用 Markdown 写清认证方式、限流、错误码约定，文档页直接渲染。
- **summary 一句话定位**：`summary` 是短句版介绍，与长 description 并存，工具生成客户端时也会用到。
- **openapi_tags 给分组加说明**：定义每个 tag 的描述甚至外部文档链接，`/docs` 里分组标题下显示说明，不只是光秃秃的分组名。
- **contact/license/terms**：联系人、许可证、服务条款写进元数据，对外发布的 API 显得正规，内部项目也可省略。
- **文档地址可改可关**：`docs_url="/api-docs"` 改路径；`docs_url=None, redoc_url=None, openapi_url=None` 全关，生产环境防接口结构裸奔。
- **路由级 summary/description**：每个路由可写 `summary`、`description`、`deprecated=True`，文档里逐接口说明，废弃接口有醒目标记。
- **openapi.json 是机器合同**：前端代码生成、接口测试、网关导入都吃这份 JSON；元数据质量直接影响生成物质量。

</details>

你可以在 **FastAPI** 应用程序中自定义多个元数据配置。

## API 元数据

你可以在设置 OpenAPI 规范和自动 API 文档 UI 中使用的以下字段：

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `title` | `str` | API 的标题。 |
| `summary` | `str` | API 的简短摘要。自 OpenAPI 3.1.0、FastAPI 0.99.0 起可用。 |
| `description` | `str` | API 的简短描述。可以使用 Markdown。 |
| `version` | `str` | API 的版本。这是你自己的应用程序的版本，而不是 OpenAPI 的版本。例如 `2.5.0`。 |
| `terms_of_service` | `str` | API 服务条款的 URL。如果提供，则必须是 URL。 |
| `contact` | `dict` | 公开的 API 的联系信息。它可以包含多个字段。`contact` 字段参数类型描述`name``str`联系人/组织的识别名称。`url``str`指向联系信息的 URL。必须采用 URL 格式。`email``str`联系人/组织的电子邮件地址。必须采用电子邮件地址的格式。 |
| 参数 | 类型 | 描述 |
| `name` | `str` | 联系人/组织的识别名称。 |
| `url` | `str` | 指向联系信息的 URL。必须采用 URL 格式。 |
| `email` | `str` | 联系人/组织的电子邮件地址。必须采用电子邮件地址的格式。 |
| `license_info` | `dict` | 公开的 API 的许可证信息。它可以包含多个字段。`license_info` 字段参数类型描述`name``str`**必须**（如果设置了 `license_info`）。用于 API 的许可证名称。`identifier``str`API 的 [SPDX](https://spdx.org/licenses/) 许可证表达式。字段 `identifier` 与字段 `url` 互斥。自 OpenAPI 3.1.0、FastAPI 0.99.0 起可用。`url``str`用于 API 的许可证的 URL。必须采用 URL 格式。 |
| 参数 | 类型 | 描述 |
| `name` | `str` | **必须**（如果设置了 `license_info`）。用于 API 的许可证名称。 |
| `identifier` | `str` | API 的 [SPDX](https://spdx.org/licenses/) 许可证表达式。字段 `identifier` 与字段 `url` 互斥。自 OpenAPI 3.1.0、FastAPI 0.99.0 起可用。 |
| `url` | `str` | 用于 API 的许可证的 URL。必须采用 URL 格式。 |

你可以按如下方式设置它们：

```python
from fastapi import FastAPI

description = """
ChimichangApp API helps you do awesome stuff. 🚀

## Items

You can **read items**.

## Users

You will be able to:

* **Create users** (_not implemented_).
* **Read users** (_not implemented_).
"""

app = FastAPI(
    title="ChimichangApp",
    description=description,
    summary="Deadpool's favorite app. Nuff said.",
    version="0.0.1",
    terms_of_service="http://example.com/terms/",
    contact={
        "name": "Deadpoolio the Amazing",
        "url": "http://x-force.example.com/contact/",
        "email": "dp@x-force.example.com",
    },
    license_info={
        "name": "Apache 2.0",
        "url": "https://www.apache.org/licenses/LICENSE-2.0.html",
    },
)

@app.get("/items/")
async def read_items():
    return [{"name": "Katana"}]
```

> **提示**
>
> 你可以在 `description` 字段中编写 Markdown，它会在输出中渲染。

通过这样设置，自动 API 文档看起来会像：

![Swagger UI：应用元数据展示](/post-images/fastapi-official/46-metadata-image01.png)

## 许可证标识符

自 OpenAPI 3.1.0 和 FastAPI 0.99.0 起，你还可以在 `license_info` 中使用 `identifier` 而不是 `url`。

例如：

```python
from fastapi import FastAPI

description = """
ChimichangApp API helps you do awesome stuff. 🚀

## Items

You can **read items**.

## Users

You will be able to:

* **Create users** (_not implemented_).
* **Read users** (_not implemented_).
"""

app = FastAPI(
    title="ChimichangApp",
    description=description,
    summary="Deadpool's favorite app. Nuff said.",
    version="0.0.1",
    terms_of_service="http://example.com/terms/",
    contact={
        "name": "Deadpoolio the Amazing",
        "url": "http://x-force.example.com/contact/",
        "email": "dp@x-force.example.com",
    },
    license_info={
        "name": "Apache 2.0",
        "identifier": "Apache-2.0",
    },
)

@app.get("/items/")
async def read_items():
    return [{"name": "Katana"}]
```

## 标签元数据

你也可以通过参数 `openapi_tags` 为用于分组路径操作的不同标签添加额外的元数据。

它接收一个列表，列表中每个标签对应一个字典。

每个字典可以包含：

- `name`（**必填**）：一个 `str`，与在你的*路径操作*和 `APIRouter` 的 `tags` 参数中使用的标签名相同。
- `description`：一个 `str`，该标签的简短描述。可以使用 Markdown，并会显示在文档 UI 中。
- `externalDocs`：一个 `dict`，描述外部文档，包含：
  - `description`：一个 `str`，该外部文档的简短描述。
  - `url`（**必填**）：一个 `str`，该外部文档的 URL。

### 创建标签元数据

让我们在带有标签的示例中为 `users` 和 `items` 试一下。

创建标签元数据并把它传递给 `openapi_tags` 参数：

```python
from fastapi import FastAPI

tags_metadata = [
    {
        "name": "users",
        "description": "Operations with users. The **login** logic is also here.",
    },
    {
        "name": "items",
        "description": "Manage items. So _fancy_ they have their own docs.",
        "externalDocs": {
            "description": "Items external docs",
            "url": "https://fastapi.tiangolo.com/",
        },
    },
]

app = FastAPI(openapi_tags=tags_metadata)

@app.get("/users/", tags=["users"])
async def get_users():
    return [{"name": "Harry"}, {"name": "Ron"}]

@app.get("/items/", tags=["items"])
async def get_items():
    return [{"name": "wand"}, {"name": "flying broom"}]
```

注意你可以在描述内使用 Markdown，例如「login」会显示为粗体（**login**）以及「fancy」会显示为斜体（*fancy*）。

> **提示**
>
> 不必为你使用的所有标签都添加元数据。

### 使用你的标签

将 `tags` 参数和*路径操作*（以及 `APIRouter`）一起使用，将其分配给不同的标签：

```python
from fastapi import FastAPI

tags_metadata = [
    {
        "name": "users",
        "description": "Operations with users. The **login** logic is also here.",
    },
    {
        "name": "items",
        "description": "Manage items. So _fancy_ they have their own docs.",
        "externalDocs": {
            "description": "Items external docs",
            "url": "https://fastapi.tiangolo.com/",
        },
    },
]

app = FastAPI(openapi_tags=tags_metadata)

@app.get("/users/", tags=["users"])
async def get_users():
    return [{"name": "Harry"}, {"name": "Ron"}]

@app.get("/items/", tags=["items"])
async def get_items():
    return [{"name": "wand"}, {"name": "flying broom"}]
```

> **注意**
>
> 阅读更多关于标签的信息[路径操作配置](https://fastapi.tiangolo.com/zh/tutorial/path-operation-configuration/#tags)。

### 查看文档

如果你现在查看文档，它们会显示所有附加的元数据：

![Swagger UI：标签元数据与顺序](/post-images/fastapi-official/46-metadata-image02.png)

### 标签顺序

每个标签元数据字典的顺序也定义了在文档用户界面显示的顺序。

例如按照字母顺序，即使 `users` 排在 `items` 之后，它也会显示在前面，因为我们将它的元数据添加为列表内的第一个字典。

## OpenAPI URL

默认情况下，OpenAPI schema服务于 `/openapi.json`。

但是你可以通过参数 `openapi_url` 对其进行配置。

例如，将其设置为服务于 `/api/v1/openapi.json`：

```python
from fastapi import FastAPI

app = FastAPI(openapi_url="/api/v1/openapi.json")

@app.get("/items/")
async def read_items():
    return [{"name": "Foo"}]
```

如果你想完全禁用 OpenAPI schema，可以将其设置为 `openapi_url=None`，这样也会禁用使用它的文档用户界面。

## 文档 URLs

你可以配置两个文档用户界面，包括：

- **Swagger UI**：服务于 `/docs`。
  - 可以使用参数 `docs_url` 设置它的 URL。
  - 可以通过设置 `docs_url=None` 禁用它。
- **ReDoc**：服务于 `/redoc`。
  - 可以使用参数 `redoc_url` 设置它的 URL。
  - 可以通过设置 `redoc_url=None` 禁用它。

例如，设置 Swagger UI 服务于 `/documentation` 并禁用 ReDoc：

```python
from fastapi import FastAPI

app = FastAPI(docs_url="/documentation", redoc_url=None)

@app.get("/items/")
async def read_items():
    return [{"name": "Foo"}]
```

## 总结

- **title/version 必写**：`FastAPI(title="Agent API", version="0.1.0")`，显示在文档页顶部并写入 OpenAPI 的 info 段。
- **description 支持 Markdown**：长描述用 Markdown 写清认证方式、限流、错误码约定，文档页直接渲染。
- **summary 一句话定位**：`summary` 是短句版介绍，与长 description 并存，工具生成客户端时也会用到。
