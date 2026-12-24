---
title: "表单请求"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 22
slug: stage1-detail-20-request-forms
summary: "能说清表单编码与 JSON 编码的区别，以及各自适用场景。会用 Annotated[..., Form()] 声明带校验的表单字段。知道 python-multipart 的作用，客户端发送方式不会用错。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 20-request-forms</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-forms/">https://fastapi.tiangolo.com/tutorial/request-forms/</a></small>

## 本节目标

- 能说清表单编码与 JSON 编码的区别，以及各自适用场景。
- 会用 `Annotated[..., Form()]` 声明带校验的表单字段。
- 知道 python-multipart 的作用，客户端发送方式不会用错。

<details>
<summary>核心要点速览</summary>

- JSON 接口字段靠模型或裸参数推断；表单字段必须显式写 `Annotated[str, Form()]`，否则会被当查询参数。
- 表单编码长得像查询串：`username=ada&password=s3cret`，放在请求体里，Content-Type 是 `application/x-www-form-urlencoded`。
- **必须装 `python-multipart`** 才能解析表单与文件，没装时接口直接报错，这是新手最常见的坑。
- `Form()` 与 `Query()/Path()` 用法一致：`min_length`、`ge/le`、默认值、可选字段都能写，校验失败同样 422。
- 表单值全是字符串，`score: int` 会自动把 `"5"` 转成 `5`，转不了 422。
- 客户端发送方式：浏览器原生 `<form>`、curl 用 `-d`、TestClient/httpx 用 `data=`；**用 `json=` 发表单接口必然 422**。
- 什么时候用表单：OAuth2 密码模式登录（规范要求）、对接只支持表单的第三方、简单 HTML 页面提交。
- 什么时候不用：自家前后端 API 优先 JSON，结构化、嵌套、类型都更清楚；表单只适合扁平键值。
- 密码字段照样只进不出：响应、日志里都不回显，示例用断言验证了这一点。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/request-forms/)。增补内容单独标注，不与官方混排。

当你需要接收表单字段而不是 JSON 时，可以使用 `Form`。

> **注意**
>
> 要使用表单，首先安装 [`python-multipart`](https://github.com/Kludex/python-multipart)。
>
> 将其添加到你的项目中：
>
> ```console
> $ uv add python-multipart
> ```

### 导入 `Form`

从 `fastapi` 导入 `Form`：

```python
from typing import Annotated

from fastapi import FastAPI, Form

app = FastAPI()

@app.post("/login/")
async def login(username: Annotated[str, Form()], password: Annotated[str, Form()]):
    return {"username": username}
```

### 定义 `Form` 参数

创建表单参数的方式与 `Body` 或 `Query` 相同：

```python
from typing import Annotated

from fastapi import FastAPI, Form

app = FastAPI()

@app.post("/login/")
async def login(username: Annotated[str, Form()], password: Annotated[str, Form()]):
    return {"username": username}
```

例如，在 OAuth2 规范的一种使用方式（称为“密码流”）中，要求将 `username` 和 `password` 作为表单字段发送。

规范要求这些字段必须精确命名为 `username` 和 `password`，并且作为表单字段发送，而不是 JSON。

使用 `Form` 可以像使用 `Body`（以及 `Query`、`Path`、`Cookie`）一样声明相同的配置，包括校验、示例、别名（例如将 `username` 写成 `user-name`）等。

> **注意**
>
> `Form` 是直接继承自 `Body` 的类。

> **提示**
>
> 要声明表单请求体，必须显式使用 `Form`，否则这些参数会被当作查询参数或请求体（JSON）参数。

### 布尔表单字段

浏览器在提交 HTML 表单时会忽略未选中的复选框。将布尔表单参数的默认值声明为 `False`，即可在复选框未选中时接收到 `False`：

```python
from typing import Annotated

from fastapi import FastAPI, Form

app = FastAPI()

@app.post("/preferences/")
async def update_preferences(subscribe: Annotated[bool, Form()] = False):
    return {"subscribe": subscribe}
```

选中的复选框会发送其值，默认值为 `"on"`。**FastAPI** 会将 `"on"` 解析为 `True`。

### 关于 "表单字段"

HTML 表单（`<form></form>`）向服务器发送数据时通常会对数据使用一种“特殊”的编码方式，这与 JSON 不同。

**FastAPI** 会确保从正确的位置读取这些数据，而不是从 JSON 中读取。

> **表单字段中的 Json**
>
> 包含 JSON 的表单字段仍然是表单数据。如果你使用 Pydantic 的 `Json[Item]` 声明该字段，Pydantic 会在 **FastAPI** 读取表单后解析该字段中的文本。浏览器可以从另一个源提交该表单，而无需进行 CORS 预检。
>
> 你很少需要在表单字段中使用 Pydantic 的 `Json`，我们也不建议在这里使用它。如果提交表单会更改数据，请考虑你的应用如何防止跨站请求伪造（CSRF）。

> **技术细节**
>
> 表单数据通常使用“媒体类型” `application/x-www-form-urlencoded` 进行编码。
>
> 但当表单包含文件时，会编码为 `multipart/form-data`。你将在下一章阅读如何处理文件。
>
> 你可以使用 `Form(media_type="multipart/form-data")` 在 OpenAPI 中描述多部分表单。组合使用表单参数或模型时，只需在一个参数上设置即可。
>
> 如果你想了解更多关于这些编码和表单字段的信息，请参阅 [MDN Web 文档的 `POST`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/POST)。

> **警告**
>
> 你可以在一个*路径操作*中声明多个 `Form` 参数，但不能同时再声明要接收为 JSON 的 `Body` 字段，因为此时请求体会使用 `application/x-www-form-urlencoded` 而不是 `application/json` 进行编码。
>
> 这不是 **FastAPI** 的限制，而是 HTTP 协议的一部分。

### 小结

使用 `Form` 来声明表单数据输入参数。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Form<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.post(&quot;/login&quot;)</span><br>
def login(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">username: Annotated[str, Form()]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;password: Annotated[str, Form()]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;username&quot;: username, &quot;token_type&quot;: &quot;bearer&quot;}</span>
</div>

## 项目对照（agent-starter）（增补）

- `/agent` 保持 JSON 不变，`AgentRequest` 模型就是正确形态。
- 将来加登录鉴权时，`POST /login` 必须按 OAuth2 规范收表单，本节的 `login` 示例就是雏形；真实实现要查库验哈希、发 token，密码绝不回显（示例断言了响应不含密码）。
- 若想做个零构建的调试页（原生 `<form>` 直接提交 prompt），后端需要一个表单版入口；但正式前端走 JSON，不要为调试页污染主接口。
- 字段超过四五个就升级到表单模型（21 节），签名保持干净。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/request-forms/

## 总结

- JSON 接口字段靠模型或裸参数推断。
- 表单编码长得像查询串：`username=ada&password=s3cret`，放在请求体里，Content-Type 是 `application/x-www-form-urlencoded`。
- **必须装 `python-multipart`**才能解析表单与文件，没装时接口直接报错，这是新手最常见的坑。

- [ ] 能说清表单编码与 JSON 编码在结构、类型、Content-Type 上的区别。
- [ ] 能写出带校验与默认值的 `Form()` 字段，并用 `data=` 正确发送。
- [ ] 知道 OAuth2 登录为什么必须是表单。
- [ ] 运行示例，确认正常登录、json 误发 422、评分校验 422 三处断言通过。
