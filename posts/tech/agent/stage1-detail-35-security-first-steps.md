---
title: "安全第一步：OAuth2 密码模式的骨架"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 37
slug: stage1-detail-35-security-first-steps
summary: "这一节先不验真假，只把 OAuth2 密码模式的形状搭出来：客户端拿用户名密码换 token，之后每个请求在请求头里带 token。理解形状之后，后面三节才逐步把假 token 换成真校验、真哈希、真 JWT。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 35-security-first-steps</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security-first-steps/">https://fastapi.tiangolo.com/tutorial/security-first-steps/</a></small>

这一节先不验真假，只把 OAuth2 密码模式的**形状**搭出来：客户端拿用户名密码换 token，之后每个请求在请求头里带 token。 理解形状之后，后面三节才逐步把假 token 换成真校验、真哈希、真 JWT。

## 本节目标

- 能说清 OAuth2 密码流的 token 获取与携带方式
- 能写出 /token 登录接口的规范返回形状
- 知道 oauth2_scheme 注入的只是原始 token

## 核心要点速览

- **OAuth2PasswordBearer 声明 token 从哪来**：`OAuth2PasswordBearer(tokenUrl="token")` 告诉 FastAPI 和文档页：登录接口在 `/token`，token 放在 `Authorization: Bearer <token>` 头里。
- **它本身是一个依赖**：把 `token: Annotated[str, Depends(oauth2_scheme)]` 写进路由参数，FastAPI 自动从请求头抽 token；没带头直接 401，路由函数根本不执行。
- **登录接口收的是表单不是 JSON**：`/token` 用 `OAuth2PasswordRequestForm`，字段固定叫 `username`、`password`，按 `application/x-www-form-urlencoded` 提交，这是 OAuth2 规范定的，别改名。
- **返回格式也是规范定的**：登录成功返回 `{"access_token": ..., "token_type": "bearer"}`，字段名不能自创，前端和文档页的 Authorize 按钮都按这个格式解析。
- **本节 token 是假的**：示例里直接把用户名当 token 发回去，纯粹演示流程；任何人猜到用户名就能冒充，绝不能这样上线。
- **文档页能直接试**：打开 `/docs` 点 Authorize，填用户名密码，Swagger UI 会自动调 `/token` 并给后续请求带上头——这正是 `tokenUrl` 声明的作用。
- **401 与 WWW-Authenticate**：没带或带错 token 时返回 401，并带 `WWW-Authenticate: Bearer` 头告诉客户端该用什么方式认证。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/security/first-steps/)。增补内容单独标注，不与官方混排。

假设你的**后端** API 位于某个域名下。

而**前端**在另一个域名，或同一域名的不同路径（或在移动应用中）。

你希望前端能通过**username** 和 **password** 与后端进行身份验证。

我们可以用 **OAuth2** 在 **FastAPI** 中实现它。

但为了节省你的时间，不必为获取少量信息而通读冗长的规范。

我们直接使用 **FastAPI** 提供的安全工具。

### 效果预览

先直接运行代码看看效果，之后再回过头理解其背后的原理。

### 创建 `main.py`

把下面的示例代码复制到 `main.py`：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

### 运行

> **注意**
>
> 当你运行 `uv add "fastapi[standard]"` 命令时，[`python-multipart`](https://github.com/Kludex/python-multipart) 包会随 **FastAPI** 自动安装。
>
> 但是，如果你使用 `uv add fastapi` 命令，默认不会包含 `python-multipart` 包。
>
> 如需手动安装，请把它添加到你的项目中：
>
> ```console
> $ uv add python-multipart
> ```
>
> 这是因为 **OAuth2** 使用“表单数据”来发送 `username` 和 `password`。

用下面的命令运行示例：

```console
$ uv run fastapi dev

<span style="color: green;">INFO</span>:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
```

### 查看

打开交互式文档：[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)。

你会看到类似这样的界面：

![官方示意图](/post-images/fastapi-official/35-security-first-steps-image01.png)

> **Authorize 按钮！**
>
> 页面右上角已经有一个崭新的“Authorize”按钮。
>
> 你的*路径操作*右上角还有一个可点击的小锁图标。

点击它，会弹出一个授权表单，可输入 `username` 和 `password`（以及其它可选字段）：

![官方示意图](/post-images/fastapi-official/35-security-first-steps-image02.png)

> **注意**
>
> 目前无论在表单中输入什么都不会生效，我们稍后就会实现它。

这当然不是面向最终用户的前端，但它是一个很棒的自动化工具，可交互式地为整个 API 提供文档。

前端团队（也可能就是你自己）可以使用它。

第三方应用和系统也可以使用它。

你也可以用它来调试、检查和测试同一个应用。

### `password` 流

现在回过头来理解这些内容。

`password` “流”（flow）是 OAuth2 定义的处理安全与身份验证的一种方式。

OAuth2 的设计目标是让后端或 API 与负责用户认证的服务器解耦。

但在这个例子中，**FastAPI** 应用同时处理 API 和认证。

从这个简化的角度来看看流程：

- 用户在前端输入 `username` 和 `password`，然后按下 `Enter`。
- 前端（运行在用户浏览器中）把 `username` 和 `password` 发送到我们 API 中的特定 URL（使用 `tokenUrl="token"` 声明）。
- API 校验 `username` 和 `password`，并返回一个“令牌”（这些我们尚未实现）。
  - “令牌”只是一个字符串，包含一些内容，之后可用来验证该用户。
  - 通常，令牌会在一段时间后过期。
    - 因此，用户过一段时间需要重新登录。
    - 如果令牌被窃取，风险也更小。它不像一把永久有效的钥匙（在大多数情况下）。
- 前端会把令牌临时存储在某处。
- 用户在前端中点击跳转到前端应用的其他部分。
- 前端需要从 API 获取更多数据。
  - 但该端点需要身份验证。
  - 因此，为了与我们的 API 进行身份验证，它会发送一个 `Authorization` 请求头，值为 `Bearer` 加上令牌。
  - 如果令牌内容是 `foobar`，`Authorization` 请求头的内容就是：`Bearer foobar`。

### **FastAPI** 的 `OAuth2PasswordBearer`

**FastAPI** 在不同抽象层级提供了多种安全工具。

本示例将使用 **OAuth2** 的 **Password** 流程并配合 **Bearer** 令牌，通过 `OAuth2PasswordBearer` 类来实现。

> **注意**
>
> “Bearer” 令牌并非唯一选项。
>
> 但它非常适合我们的用例。
>
> 对于大多数用例，它也可能是最佳选择，除非你是 OAuth2 专家，并明确知道为何其他方案更适合你的需求。
>
> 在那种情况下，**FastAPI** 同样提供了相应的构建工具。

创建 `OAuth2PasswordBearer` 类实例时，需要传入 `tokenUrl` 参数。该参数包含客户端（运行在用户浏览器中的前端）用来发送 `username` 和 `password` 以获取令牌的 URL。

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

> **提示**
>
> 这里的 `tokenUrl="token"` 指向的是尚未创建的相对 URL `token`，等价于 `./token`。
>
> 因为使用的是相对 URL，若你的 API 位于 `https://example.com/`，它将指向 `https://example.com/token`；若你的 API 位于 `https://example.com/api/v1/`，它将指向 `https://example.com/api/v1/token`。
>
> 使用相对 URL 很重要，这能确保你的应用在诸如[使用代理](https://fastapi.tiangolo.com/zh/advanced/behind-a-proxy/)等高级用例中依然正常工作。

这个参数不会创建该端点 / *路径操作*，而是声明客户端应使用 `/token` 这个 URL 来获取令牌。这些信息会用于 OpenAPI，进而用于交互式 API 文档系统。

我们很快也会创建对应的实际路径操作。

> **注意**
>
> 如果你是非常严格的 “Pythonista”，可能不喜欢使用参数名 `tokenUrl` 而不是 `token_url`。
>
> 这是因为它使用了与 OpenAPI 规范中相同的名称。这样当你需要深入了解这些安全方案时，可以直接复制粘贴去查找更多信息。

`oauth2_scheme` 变量是 `OAuth2PasswordBearer` 的一个实例，同时它也是“可调用”的。

可以像这样调用：

```text
oauth2_scheme(some, parameters)
```

因此，它可以与 `Depends` 一起使用。

#### 使用

现在你可以通过 `Depends` 将 `oauth2_scheme` 作为依赖传入。

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

该依赖会提供一个 `str`，赋值给*路径操作函数*的参数 `token`。

**FastAPI** 会据此在 OpenAPI 架构（以及自动生成的 API 文档）中定义一个“安全方案”。

> **技术细节**
>
> **FastAPI** 之所以知道可以使用（在依赖中声明的）`OAuth2PasswordBearer` 在 OpenAPI 中定义安全方案，是因为它继承自 `fastapi.security.oauth2.OAuth2`，而后者又继承自 `fastapi.security.base.SecurityBase`。
>
> 所有与 OpenAPI（以及自动 API 文档）集成的安全工具都继承自 `SecurityBase`，这就是 **FastAPI** 能将它们集成到 OpenAPI 的方式。

### 它做了什么

它会在请求中查找 `Authorization` 请求头，检查其值是否为 `Bearer` 加上一些令牌，并将该令牌作为 `str` 返回。

如果没有 `Authorization` 请求头，或者其值不包含 `Bearer` 令牌，它会直接返回 401 状态码错误（`UNAUTHORIZED`）。

你甚至无需检查令牌是否存在即可返回错误；只要你的函数被执行，就可以确定会拿到一个 `str` 类型的令牌。

你已经可以在交互式文档中试试了：

![官方示意图](/post-images/fastapi-official/35-security-first-steps-image03.png)

我们还没有验证令牌是否有效，但这已经是一个良好的开端。

### 小结

只需增加三四行代码，你就已经拥有了一种初步的安全机制。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Depends, FastAPI<br>
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm<br>
<br>
app = FastAPI()<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">oauth2_scheme = OAuth2PasswordBearer(tokenUrl=&quot;token&quot;)</span><br>
<br>
@app.post(&quot;/token&quot;)<br>
async def login(<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">form: Annotated[OAuth2PasswordRequestForm, Depends()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;access_token&quot;: form.username, &quot;token_type&quot;: &quot;bearer&quot;}</span>  # 假 token，仅演示<br>
<br>
@app.get(&quot;/items/&quot;)<br>
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;token&quot;: token}
</div>

## 项目对照（agent-starter）（增补）

agent-starter 后续接真实模型 API 后，`/agent` 每次调用都花钱，认证是防刷的第一道门。落地方案：
加 `/token` 登录接口（用户先写死在配置里也行），`/agent` 和未来的会话接口加 token 依赖，`/health` 保持公开给探活。这一节先把骨架搭对，校验逻辑按 36–38 节逐步补真。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. `OAuth2PasswordBearer` 和 `OAuth2PasswordRequestForm` 分别用在哪类接口？
2. 登录成功返回的两个字段名为什么不能改？
3. token 放在请求哪里、什么格式？

<details><summary>答案</summary>

1. 前者用在业务接口抽 token，后者用在登录接口收用户名密码表单。
2. OAuth2 规范固定为 access_token 和 token_type，客户端与文档页按此解析。
3. Authorization 请求头，格式 Bearer 加空格加 token。

</details>

## 总结

- **OAuth2PasswordBearer 声明 token 从哪来**：`OAuth2PasswordBearer(tokenUrl="token")` 告诉 FastAPI 和文档页：登录接口在 `/token`，token 放在 `Authorization: Bearer <token>` 头里。
- **它本身是一个依赖**：把 `token: Annotated[str, Depends(oauth2_scheme)]` 写进路由参数，FastAPI 自动从请求头抽 token。
- **登录接口收的是表单不是 JSON**：`/token` 用 `OAuth2PasswordRequestForm`，字段固定叫 `username`、`password`，按 `application/x-www-form-urlencoded` 提交，这是 OAuth2 规范定的，别改名。
