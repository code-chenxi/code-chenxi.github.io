---
title: "请求头参数模型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 18
slug: stage1-detail-16-header-param-models
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/header-param-models/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 16-header-param-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/header-param-models/">https://fastapi.tiangolo.com/tutorial/header-param-models/</a></small>

请求头成组出现时收进模型：`Annotated[Headers, Header()]`。与 Cookie 模型同构，注意头名下划线转换在模型字段上同样生效。

## 本节目标

- 能定义并注入 Header 模型
- 知道与单参数的取舍和 extra 策略

## 核心要点速览

- **Header 模型 = BaseModel + `Annotated[Model, Header()]`**，字段即头名（下划线转连字符）。
- **同样慎用 extra='forbid'**：浏览器/代理会带大量标准头，forbid 必误杀。
- **字段默认值处理缺失头**：追踪 ID 可选、User-Agent 可选，都给 None 默认。
- **约束照常**：Field(min_length=...) 校验 API Key 格式等。
- **复用价值**：追踪+鉴权+客户端信息一组头，多个接口共用同一模型，日志字段统一。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/header-param-models/)。增补内容单独标注，不与官方混排。

如果您有一组相关的 **header 参数**，您可以创建一个 **Pydantic 模型**来声明它们。

这将允许您在**多个地方**能够**重用模型**，并且可以一次性声明所有参数的验证和元数据。😎

> **注意**
>
> 自 FastAPI 版本 `0.115.0` 起支持此功能。🤓

### 使用 Pydantic 模型的 Header 参数

在 **Pydantic 模型**中声明所需的 **header 参数**，然后将参数声明为 `Header` :

```python
from typing import Annotated

from fastapi import FastAPI, Header
from pydantic import BaseModel

app = FastAPI()

class CommonHeaders(BaseModel):
    host: str
    save_data: bool
    if_modified_since: str | None = None
    traceparent: str | None = None
    x_tag: list[str] = []

@app.get("/items/")
async def read_items(headers: Annotated[CommonHeaders, Header()]):
    return headers
```

**FastAPI** 将从请求中接收到的 **headers** 中**提取**出**每个字段**的数据，并提供您定义的 Pydantic 模型。

### 查看文档

您可以在文档 UI 的 `/docs` 中查看所需的 headers：

![官方示意图](/post-images/fastapi-official/16-header-param-models-image01.png)

### 禁止额外的 Headers

在某些特殊使用情况下（可能并不常见），您可能希望**限制**您想要接收的 headers。

您可以使用 Pydantic 的模型配置来禁止（ `forbid` ）任何额外（ `extra` ）字段：

```python
from typing import Annotated

from fastapi import FastAPI, Header
from pydantic import BaseModel

app = FastAPI()

class CommonHeaders(BaseModel):
    model_config = {"extra": "forbid"}

    host: str
    save_data: bool
    if_modified_since: str | None = None
    traceparent: str | None = None
    x_tag: list[str] = []

@app.get("/items/")
async def read_items(headers: Annotated[CommonHeaders, Header()]):
    return headers
```

如果客户尝试发送一些**额外的 headers**，他们将收到**错误**响应。

例如，如果客户端尝试发送一个值为 `plumbus` 的 `tool` header，客户端将收到一个**错误**响应，告知他们 header 参数 `tool` 是不允许的：

```json
{
    "detail": [
        {
            "type": "extra_forbidden",
            "loc": ["header", "tool"],
            "msg": "Extra inputs are not permitted",
            "input": "plumbus",
        }
    ]
}
```

### 禁用下划线转换

与常规的 header 参数相同，当参数名中包含下划线时，会**自动转换为连字符**。

例如，如果你的代码中有一个名为 `save_data` 的 header 参数，那么预期的 HTTP 头将是 `save-data`，并且在文档中也会以这种形式显示。

如果由于某些原因你需要禁用这种自动转换，你也可以在用于 header 参数的 Pydantic 模型中进行设置。

```python
from typing import Annotated

from fastapi import FastAPI, Header
from pydantic import BaseModel

app = FastAPI()

class CommonHeaders(BaseModel):
    host: str
    save_data: bool
    if_modified_since: str | None = None
    traceparent: str | None = None
    x_tag: list[str] = []

@app.get("/items/")
async def read_items(
    headers: Annotated[CommonHeaders, Header(convert_underscores=False)],
):
    return headers
```

> **警告**
>
> 在将 `convert_underscores` 设为 `False` 之前，请注意某些 HTTP 代理和服务器不允许使用带下划线的 headers。

### 组合参数模型

你可以将多个 header 参数模型与单独的 header 参数及依赖项组合使用。每个模型都会独立提取和验证，如[查询参数模型](https://fastapi.tiangolo.com/zh/tutorial/query-param-models/#combine-parameter-models)中所述。

每个模型的 `extra` 配置都适用于所有 header 参数，包括在其他模型或依赖项中声明的参数。使用 `extra="forbid"` 时，不属于该模型的任何 header 都会被拒绝。使用 `extra="allow"` 时，这些 headers 会作为模型的额外字段包含在内。

每个模型在读取请求和生成 OpenAPI 时，都会使用各自的 `Header(convert_underscores=...)` 设置。显式指定的字段别名会原样用作 header 名称。

### 可选的 Header 参数模型

使用 `| None` 声明 header 参数模型，并将默认值设为 `None`，即可将这组参数设为可选。

```python
from typing import Annotated

from fastapi import FastAPI, Header
from pydantic import BaseModel

app = FastAPI()

class ClientHeaders(BaseModel):
    x_client_name: str
    x_client_version: str

@app.get("/items/")
async def read_items(client: Annotated[ClientHeaders | None, Header()] = None):
    return client
```

如果既未发送 `x-client-name` 也未发送 `x-client-version`，则 `client` 为 `None`。如果发送了其中任意一个，FastAPI 就会验证模型，并要求提供这两个字段。

默认值、额外字段和 OpenAPI 的规则与[可选的查询参数模型](https://fastapi.tiangolo.com/zh/tutorial/query-param-models/#optional-query-parameter-models)相同。

`Host` 等 headers 也遵循模型的 `extra` 配置。使用 `extra="allow"` 时，即使未提供任何一个已声明的字段，这些 headers 也会使模型被视为已提供。

### 总结

您可以使用 **Pydantic 模型**在 **FastAPI** 中声明 **headers**。😎

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Header<br>
from pydantic import BaseModel<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class TraceHeaders(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;x_request_id: str | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;user_agent: str | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">x_client_version: str | None = None</span><br>
<br>
@app.get(&quot;/ping&quot;)<br>
def ping(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">headers: Annotated[TraceHeaders, Header()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return headers.model_dump()
</div>

## 项目对照（agent-starter）（增补）

- 给所有接口统一注入 TraceHeaders，日志里固定带 request_id 和客户端版本，排查问题有据可查。
- X-API-Key 若做简单鉴权可放进头模型并校验格式，正式鉴权走安全章节依赖。
- 头模型字段全可选，保证 curl 裸调不带头也能通。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. Header 模型字段 x_request_id 匹配哪个头？
   <details><summary>看答案</summary>
   X-Request-Id，转换规则与单参数一致。
   </details>
2. 为什么不能 extra='forbid'？
   <details><summary>看答案</summary>
   请求会带大量标准头，forbid 会误杀。
   </details>
3. 与 Cookie 模型的区别？
   <details><summary>看答案</summary>
   来源标注 Header() vs Cookie()，其余同构。
   </details>

## 总结

- **Header 模型 = BaseModel + `Annotated[Model, Header()]`**，字段即头名（下划线转连字符）。
- **同样慎用 extra='forbid'**：浏览器/代理会带大量标准头，forbid 必误杀。
- **字段默认值处理缺失头**：追踪 ID 可选、User-Agent 可选，都给 None 默认。

- [ ] 能定义并注入 Header 模型
- [ ] 知道与单参数的取舍和 extra 策略
