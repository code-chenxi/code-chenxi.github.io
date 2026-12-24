---
title: "表单模型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 23
slug: stage1-detail-21-request-form-models
summary: "会把散写的 Form() 字段收进 Pydantic 模型并正确声明。理解 extra=\"forbid\" 的价值与表单模型的能力边界。能判断什么时候用散字段、什么时候用模型。上一节的反馈接口只有三个字段，散写没问题。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 21-request-form-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-form-models/">https://fastapi.tiangolo.com/tutorial/request-form-models/</a></small>

## 本节目标

- 会把散写的 `Form()` 字段收进 Pydantic 模型并正确声明。
- 理解 `extra="forbid"` 的价值与表单模型的能力边界。
- 能判断什么时候用散字段、什么时候用模型。

<details>
<summary>核心要点速览</summary>

- 写法核心：`data: Annotated[FeedbackForm, Form()]`，模型每个字段就是一个表单字段。
- 约束写在模型里：`Field(min_length=2)`、`Field(ge=1, le=5)`，与 JSON 请求体模型完全同一套。
- 默认值即可选字段，`list[str]` 字段收同名重复值（如 `tags=快&tags=准`）。
- **`extra="forbid"` 值得开**：多传未声明字段直接 422，字段名拼错（如 `scroe`）不会被静默吞掉。
- 与 JSON 模型的区别只在编码：表单值全是字符串再转换，`score="5"` 变 `5`、`remember="true"` 变 `True`。
- 模型可复用：同一个 `LoginForm` 可被多个接口共用，也能脱离 HTTP 单独做单元测试。
- 函数签名只剩一个参数，字段增删只动模型，不动签名，接口层更干净。
- 客户端发送不变：`data=` 传字典，列表值自动展开成同名多值。
- 嵌套模型在表单里基本用不了：表单是扁平键值，需要嵌套就改 JSON。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/request-form-models/)。增补内容单独标注，不与官方混排。

你可以在 FastAPI 中使用 **Pydantic 模型**声明**表单字段**。

> **注意**
>
> 要使用表单，首先安装 [`python-multipart`](https://github.com/Kludex/python-multipart)。
>
> 将它添加到你的项目：
>
> ```console
> $ uv add python-multipart
> ```

> **注意**
>
> 自 FastAPI 版本 `0.113.0` 起支持此功能。🤓

### 表单的 Pydantic 模型

你只需声明一个 **Pydantic 模型**，其中包含你希望接收的**表单字段**，然后将参数声明为 `Form`：

```python
from typing import Annotated

from fastapi import FastAPI, Form
from pydantic import BaseModel

app = FastAPI()

class FormData(BaseModel):
    username: str
    password: str

@app.post("/login/")
async def login(data: Annotated[FormData, Form()]):
    return data
```

**FastAPI** 将从请求中的**表单数据**中**提取**出**每个字段**的数据，并提供你定义的 Pydantic 模型。

对于 [HTML 复选框](https://fastapi.tiangolo.com/zh/tutorial/request-forms/#boolean-form-fields)，请将布尔字段的默认值声明为 `False`。

### 检查文档

你可以在文档 UI 中验证它，地址为 `/docs`：

![官方示意图](/post-images/fastapi-official/21-request-form-models-image01.png)

### 禁止额外的表单字段

在某些特殊使用情况下（可能并不常见），你可能希望将表单字段**限制**为仅在 Pydantic 模型中声明过的字段，并**禁止**任何**额外**的字段。

> **注意**
>
> 自 FastAPI 版本 `0.114.0` 起支持此功能。🤓

你可以使用 Pydantic 的模型配置来 `forbid` 任何 `extra` 字段：

```python
from typing import Annotated

from fastapi import FastAPI, Form
from pydantic import BaseModel

app = FastAPI()

class FormData(BaseModel):
    username: str
    password: str
    model_config = {"extra": "forbid"}

@app.post("/login/")
async def login(data: Annotated[FormData, Form()]):
    return data
```

如果客户端尝试发送一些额外的数据，他们将收到**错误**响应。

例如，客户端尝试发送如下表单字段：

- `username`: `Rick`
- `password`: `Portal Gun`
- `extra`: `Mr. Poopybutthole`

他们将收到一条错误响应，表明字段 `extra` 不被允许：

```json
{
    "detail": [
        {
            "type": "extra_forbidden",
            "loc": ["body", "extra"],
            "msg": "Extra inputs are not permitted",
            "input": "Mr. Poopybutthole"
        }
    ]
}
```

### 组合表单模型

你可以将多个表单模型与单独的 `Form` 参数组合使用。

```python
from typing import Annotated

from fastapi import FastAPI, Form
from pydantic import BaseModel

app = FastAPI()

class Profile(BaseModel):
    name: str

class Preferences(BaseModel):
    tags: list[str] = []

@app.post("/profiles/")
async def create_profile(
    profile: Annotated[Profile, Form()],
    preferences: Annotated[Preferences, Form()],
    token: Annotated[str, Form()],
):
    return {"profile": profile, "preferences": preferences, "token": token}
```

客户端将 `name`、`tags` 和 `token` 作为表单字段发送。每个模型独立验证表单字段。

每个模型的 `extra` 配置都适用于所有表单字段，包括在其他参数或依赖项中声明的字段和文件。使用 `extra="forbid"` 时，该模型之外的任何字段都会被拒绝。使用 `extra="allow"` 时，这些字段会作为模型的额外数据被包含进来。

如果多个声明使用相同的表单字段名，每个声明都会验证该字段的值。请为共享字段使用兼容的类型和约束，以便 OpenAPI schema 能一致地描述它们。

### 可选表单模型

使用 `| None` 并将默认值设为 `None` 来声明表单模型，即可使这组字段变为可选。

```python
from typing import Annotated

from fastapi import FastAPI, Form
from pydantic import BaseModel

app = FastAPI()

class Profile(BaseModel):
    name: str
    age: int

@app.post("/profiles/")
async def create_profile(
    token: Annotated[str, Form()],
    profile: Annotated[Profile | None, Form()] = None,
):
    return {"token": token, "profile": profile}
```

如果既未发送 `name` 也未发送 `age`，则 `profile` 为 `None`。如果发送了其中任意一个字段，FastAPI 就会验证模型，并要求提供这两个字段。提交空值也算作提供了字段。

使用 `| None` 但不设置默认值时，该参数仍然是必填的。

额外字段遵循模型的 `extra` 配置。被忽略的额外字段不会使模型被视为已提供。

仅包含未勾选复选框的可选模型会被省略。发送 `enabled=false` 这样的值可以显式提供该模型。

### 可选的表单模型联合类型

你也可以使用可选的模型联合类型。

```python
from typing import Annotated, Literal

from fastapi import FastAPI, Form
from pydantic import BaseModel

app = FastAPI()

class Person(BaseModel):
    kind: Literal["person"]
    name: str

class Company(BaseModel):
    kind: Literal["company"]
    company_name: str

@app.post("/contacts/")
async def create_contact(
    contact: Annotated[Person | Company | None, Form(discriminator="kind")] = None,
):
    return contact
```

如果未发送任何表单字段，则 `contact` 为 `None`。发送 `kind=person` 和 `name`，或发送 `kind=company` 和 `company_name`。判别器会选择要验证的模型。

### 组合表单模型联合类型

你可以将联合类型与其他表单模型、单独的 `Form` 参数以及 `File` 参数组合使用。每个联合类型都会独立验证。

```python
from typing import Annotated, Literal

from fastapi import FastAPI, Form
from pydantic import BaseModel

app = FastAPI()

class Person(BaseModel):
    contact_type: Literal["person"]
    name: str

class Company(BaseModel):
    contact_type: Literal["company"]
    company_name: str

class Email(BaseModel):
    notification_type: Literal["email"]
    email: str

class SMS(BaseModel):
    notification_type: Literal["sms"]
    phone: str

@app.post("/contacts/")
async def create_contact(
    contact: Annotated[Person | Company, Form(discriminator="contact_type")],
    token: Annotated[str, Form()],
    notification: Annotated[
        Email | SMS | None, Form(discriminator="notification_type")
    ] = None,
):
    return {"contact": contact, "notification": notification, "token": token}
```

在同一个表单中发送所有字段。例如，发送 `contact_type=person`、`name=Rick`、`notification_type=email`、`email=rick@example.com` 和 `token=secret`。

省略通知字段即可让 `notification` 保持为 `None`。

### 表单模型与文件

你也可以将表单模型与[文件参数](https://fastapi.tiangolo.com/zh/tutorial/request-files/)组合使用。

```python
from typing import Annotated

from fastapi import FastAPI, Form, UploadFile
from pydantic import BaseModel

app = FastAPI()

class Profile(BaseModel):
    name: str

@app.post("/profiles/")
async def create_profile(profile: Annotated[Profile, Form()], avatar: UploadFile):
    return {"profile": profile, "filename": avatar.filename}
```

这里，客户端使用 `multipart/form-data` 发送 `name` 字段和 `avatar` 文件。

### 总结

你可以使用 Pydantic 模型在 FastAPI 中声明表单字段。😎

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
class FeedbackForm(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">model_config = ConfigDict(extra=&quot;forbid&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;topic: str = Field(min_length=2, max_length=20)<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">score: int = Field(ge=1, le=5)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;comment: str = &quot;&quot;<br>
<br>
@app.post(&quot;/feedback&quot;)<br>
def feedback(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">data: Annotated[FeedbackForm, Form()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return data.model_dump()
</div>

## 项目对照（agent-starter）（增补）

- 将来登录接口用 `LoginForm`（username/password/remember）收表单，校验集中一处。
- 若做无 JS 调试页，表单模型可复用 `AgentRequest` 的长度与去空白规则，避免 JSON 与表单两套标准漂移。
- 判断标准：字段 ≤3 个且不复用，散写 `Form()` 更直白；字段多、要复用、要单测校验逻辑，就上模型。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/request-form-models/

## 总结

- 写法核心：`data: Annotated[FeedbackForm, Form()]`，模型每个字段就是一个表单字段。
- 约束写在模型里：`Field(min_length=2)`、`Field(ge=1, le=5)`，与 JSON 请求体模型完全同一套。
- 默认值即可选字段，`list[str]` 字段收同名重复值（如 `tags=快&tags=准`）。

- [ ] 能默写 `Annotated[模型, Form()]` 声明并说清漏写 Form 的后果。
- [ ] 能解释 extra=forbid 防什么、什么场景不开。
- [ ] 能说清表单模型与查询/请求头参数模型的共同模式。
- [ ] 运行示例，确认正常提交、多传字段 422、约束 422、布尔转换四处断言通过。
