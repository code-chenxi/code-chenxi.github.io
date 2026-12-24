---
title: "元数据与文档地址：把 API 文档做专业"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 48
slug: stage1-detail-46-metadata
summary: "FastAPI(...) 的参数决定 OpenAPI 文档的门面：标题、描述、版本、联系方式，以及 /docs、/redoc、/openapi.json 三个地址的开关。文档是给调用方看的合同，元数据写全能省大量沟通；"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 46-metadata</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/metadata/">https://fastapi.tiangolo.com/tutorial/metadata/</a></small>

`FastAPI(...)` 的参数决定 OpenAPI 文档的门面：标题、描述、版本、联系方式，以及 `/docs`、`/redoc`、`/openapi.json` 三个地址的开关。 文档是给调用方看的合同，元数据写全能省大量沟通；生产环境则要考虑是否关掉文档入口。

## 本节目标

- 能配 title/description/openapi_tags
- 知道元数据只影响文档展示

## 核心要点速览

- **title/version 必写**：`FastAPI(title="Agent API", version="0.1.0")`，显示在文档页顶部并写入 OpenAPI 的 info 段。
- **description 支持 Markdown**：长描述用 Markdown 写清认证方式、限流、错误码约定，文档页直接渲染。
- **summary 一句话定位**：`summary` 是短句版介绍，与长 description 并存，工具生成客户端时也会用到。
- **openapi_tags 给分组加说明**：定义每个 tag 的描述甚至外部文档链接，`/docs` 里分组标题下显示说明，不只是光秃秃的分组名。
- **contact/license/terms**：联系人、许可证、服务条款写进元数据，对外发布的 API 显得正规，内部项目也可省略。
- **文档地址可改可关**：`docs_url="/api-docs"` 改路径；`docs_url=None, redoc_url=None, openapi_url=None` 全关，生产环境防接口结构裸奔。
- **路由级 summary/description**：每个路由可写 `summary`、`description`、`deprecated=True`，文档里逐接口说明，废弃接口有醒目标记。
- **openapi.json 是机器合同**：前端代码生成、接口测试、网关导入都吃这份 JSON；元数据质量直接影响生成物质量。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/metadata/)。增补内容单独标注，不与官方混排。

你可以在 **FastAPI** 应用程序中自定义多个元数据配置。

### API 元数据

你可以在设置 OpenAPI 规范和自动 API 文档 UI 中使用的以下字段：

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `title` | `str` | API 的标题。 |
| `summary` | `str` | API 的简短摘要。 自 OpenAPI 3.1.0、FastAPI 0.99.0 起可用。 |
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

![官方示意图](/post-images/fastapi-official/46-metadata-image01.png)

### 许可证标识符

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

### 标签元数据

你也可以通过参数 `openapi_tags` 为用于分组路径操作的不同标签添加额外的元数据。

它接收一个列表，列表中每个标签对应一个字典。

每个字典可以包含：

- `name`（**必填**）：一个 `str`，与在你的*路径操作*和 `APIRouter` 的 `tags` 参数中使用的标签名相同。
- `description`：一个 `str`，该标签的简短描述。可以使用 Markdown，并会显示在文档 UI 中。
- `externalDocs`：一个 `dict`，描述外部文档，包含：
  - `description`：一个 `str`，该外部文档的简短描述。
  - `url`（**必填**）：一个 `str`，该外部文档的 URL。

#### 创建标签元数据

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

#### 使用你的标签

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

#### 查看文档

如果你现在查看文档，它们会显示所有附加的元数据：

![官方示意图](/post-images/fastapi-official/46-metadata-image02.png)

#### 标签顺序

每个标签元数据字典的顺序也定义了在文档用户界面显示的顺序。

例如按照字母顺序，即使 `users` 排在 `items` 之后，它也会显示在前面，因为我们将它的元数据添加为列表内的第一个字典。

### OpenAPI URL

默认情况下，OpenAPI 模式服务于 `/openapi.json`。

但是你可以通过参数 `openapi_url` 对其进行配置。

例如，将其设置为服务于 `/api/v1/openapi.json`：

```python
from fastapi import FastAPI

app = FastAPI(openapi_url="/api/v1/openapi.json")

@app.get("/items/")
async def read_items():
    return [{"name": "Foo"}]
```

如果你想完全禁用 OpenAPI 模式，可以将其设置为 `openapi_url=None`，这样也会禁用使用它的文档用户界面。

### 文档 URLs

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

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">tags_metadata = [</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;{&quot;name&quot;: &quot;agent&quot;, &quot;description&quot;: &quot;对话与工具调用&quot;},<br>
&nbsp;&nbsp;&nbsp;&nbsp;{&quot;name&quot;: &quot;system&quot;, &quot;description&quot;: &quot;健康检查等系统接口&quot;},<br>
]<br>
<br>
app = FastAPI(<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">title=&quot;Agent Starter API&quot;</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;summary=&quot;Mock Agent 演示服务&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;description=&quot;## 说明\n- 先调 /token 登录\n- 请求头带 Bearer token&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;version=&quot;0.1.0&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">openapi_tags=tags_metadata</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;contact={&quot;name&quot;: &quot;维护者&quot;, &quot;email&quot;: &quot;dev@example.com&quot;},<br>
)<br>
<br>
@app.get(&quot;/health&quot;, tags=[&quot;system&quot;], summary=&quot;健康检查&quot;)<br>
async def health():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;status&quot;: &quot;ok&quot;}
</div>

## 项目对照（agent-starter）（增补）

agent-starter 元数据落地方案：title=「Agent Starter API」，description 写三件事——认证流程（/token + Bearer）、
流式事件格式（type 字段约定）、错误响应格式（detail 字段）。openapi_tags 按 auth/agent/conversations/system 四组写说明。本地开发开文档，部署到公网时用环境变量控制是否关闭三件套。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 关文档要关哪三个参数？
2. 函数 docstring 在文档里起什么作用？
3. version 与 URL 里的 v1 关系？

<details><summary>答案</summary>

1. docs_url、redoc_url、openapi_url 全设 None。
2. 自动成为该接口的 description。
3. 不同概念但应可对应，发版同步更新。

</details>

## 总结

- **title/version 必写**：`FastAPI(title="Agent API", version="0.1.0")`，显示在文档页顶部并写入 OpenAPI 的 info 段。
- **description 支持 Markdown**：长描述用 Markdown 写清认证方式、限流、错误码约定，文档页直接渲染。
- **summary 一句话定位**：`summary` 是短句版介绍，与长 description 并存，工具生成客户端时也会用到。
