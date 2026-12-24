---
title: "中间件：在每个请求前后插一手"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 41
slug: stage1-detail-39-middleware
summary: "中间件是包在所有路由外面的一层：请求进来先过它，响应出去再过它。计时、日志、加响应头这类每个接口都要做的事放这里。和依赖的区别：依赖是某个路由主动声明的，中间件是全局无条件执行的，连 404 的请求也会经过。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 39-middleware</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/middleware/">https://fastapi.tiangolo.com/tutorial/middleware/</a></small>

中间件是包在所有路由外面的一层：请求进来先过它，响应出去再过它。计时、日志、加响应头这类**每个接口都要做**的事放这里。 和依赖的区别：依赖是某个路由主动声明的，中间件是全局无条件执行的，连 404 的请求也会经过。

## 本节目标

- 能写出包住请求的中间件
- 知道 call_next 前后分别是请求前/响应后
- 能给响应加自定义头

## 核心要点速览

- **洋葱模型**：请求从外层中间件穿到路由，响应再原路穿回。`call_next(request)` 之前是「请求前」，之后是「响应后」。
- **写法一：装饰器**：`@app.middleware("http")` 装饰一个 `async def f(request, call_next)` 函数，最直观，适合简单逻辑。
- **写法二：类**：继承 `BaseHTTPMiddleware` 或写纯 ASGI 中间件类，用 `app.add_middleware(类, 参数...)` 注册，适合可复用、可配置的组件。
- **执行顺序：后加的先跑**：最后添加的中间件在最外层，请求时最先执行、响应时最后执行。顺序敏感时（如先认证再限流）要算清楚。
- **典型用途**：加 `X-Process-Time` 计时头、请求日志、统一响应头、请求 ID 注入。官方示例就是计时头。
- **能改请求也能改响应**：响应后可 `response.headers[...] = ...`；请求前可校验并直接返回响应短路掉路由，但认证更推荐用依赖（能进 OpenAPI 文档）。
- **注意流式响应**：`BaseHTTPMiddleware` 会缓冲响应体，可能破坏流式/SSE 的逐块发送；流式场景用纯 ASGI 中间件或避开这一层。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/middleware/)。增补内容单独标注，不与官方混排。

你可以向 **FastAPI** 应用添加中间件。

“中间件”是一个函数，它会在每个特定的*路径操作*处理每个**请求**之前运行，也会在返回每个**响应**之前运行。

- 它接收你的应用的每一个**请求**。
- 然后它可以对这个**请求**做一些事情或者执行任何需要的代码。
- 然后它将这个**请求**传递给应用程序的其他部分（某个*路径操作*）处理。
- 之后它获取应用程序生成的**响应**（由某个*路径操作*产生）。
- 它可以对该**响应**做一些事情或者执行任何需要的代码。
- 然后它返回这个**响应**。

> **技术细节**
>
> 如果你有使用 `yield` 的依赖，依赖中的退出代码会在中间件之后运行。
>
> 如果有任何后台任务（会在[后台任务](https://fastapi.tiangolo.com/zh/tutorial/background-tasks/)一节中介绍，你稍后会看到），它们会在所有中间件之后运行。

### 创建中间件

要创建中间件，你可以在函数的顶部使用装饰器 `@app.middleware("http")`。

中间件函数会接收：

- `request`。
- 一个函数 `call_next`，它会把 `request` 作为参数接收。
  - 这个函数会把 `request` 传递给相应的*路径操作*。
  - 然后它返回由相应*路径操作*生成的 `response`。
- 在返回之前，你可以进一步修改 `response`。

```python
import time

from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    process_time = time.perf_counter() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

> **提示**
>
> 请记住可以[使用 `X-` 前缀](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers)添加专有自定义请求头。
>
> 但是如果你有希望让浏览器中的客户端可见的自定义请求头，你需要把它们加到你的 CORS 配置（[CORS（跨域资源共享）](https://fastapi.tiangolo.com/zh/tutorial/cors/)）的 `expose_headers` 参数中，参见 [Starlette 的 CORS 文档](https://starlette.dev/middleware/#corsmiddleware)。

> **技术细节**
>
> 你也可以使用 `from starlette.requests import Request`。
>
> **FastAPI** 为了开发者方便提供了该对象，但它直接来自 Starlette。

#### 在 `response` 之前与之后

你可以在任何*路径操作*接收 `request` 之前，添加要与该 `request` 一起运行的代码。

也可以在生成 `response` 之后、返回之前添加代码。

例如，你可以添加一个自定义请求头 `X-Process-Time`，其值为处理请求并生成响应所花费的秒数：

```python
import time

from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.perf_counter()
    response = await call_next(request)
    process_time = time.perf_counter() - start_time
    response.headers["X-Process-Time"] = str(process_time)
    return response
```

> **提示**
>
> 这里我们使用 [`time.perf_counter()`](https://docs.python.org/3/library/time.html#time.perf_counter) 而不是 `time.time()`，因为在这类场景中它可能更精确。🤓

### 多个中间件的执行顺序

当你使用 `@app.middleware()` 装饰器或 `app.add_middleware()` 方法添加多个中间件时，每个新中间件都会包裹应用，形成一个栈。最后添加的中间件是“最外层”的，最先添加的是“最内层”的。

在请求路径上，最外层的中间件先运行。

在响应路径上，它最后运行。

例如：

```text
app.add_middleware(MiddlewareA)
app.add_middleware(MiddlewareB)
```

这会产生如下执行顺序：

- **请求**：MiddlewareB → MiddlewareA → 路由
- **响应**：路由 → MiddlewareA → MiddlewareB

这种栈式行为确保中间件按可预测且可控的顺序执行。

### 其他中间件

你可以稍后在[高级用户指南：高级中间件](https://fastapi.tiangolo.com/zh/advanced/middleware/)中阅读更多关于其他中间件的内容。

你将在下一节中了解如何使用中间件处理 CORS。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
import time<br>
from fastapi import FastAPI, Request<br>
<br>
app = FastAPI()<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">@app.middleware(&quot;http&quot;)</span><br>
async def add_process_time(request: Request, call_next):<br>
&nbsp;&nbsp;&nbsp;&nbsp;start = time.perf_counter()<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">response = await call_next(request)</span>          # 路由在这里执行<br>
&nbsp;&nbsp;&nbsp;&nbsp;elapsed = time.perf_counter() - start<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">response.headers[&quot;X-Process-Time&quot;] = f&quot;{elapsed:.4f}&quot;</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return response<br>
<br>
@app.get(&quot;/ping&quot;)<br>
async def ping():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;pong&quot;: True}
</div>

## 项目对照（agent-starter）（增补）

agent-starter 的中间件规划：最外层请求 ID + 计时日志（记录路径、状态码、耗时，后续接 token 用量），
CORS 按 40 节配置（前端联调时开）。`/agent` 的流式版本上线后，要验证日志中间件没有缓冲流式响应——这是 43、44 节和本节的交叉点，测试时专门用流式接口回归。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. `call_next` 代表什么？
2. 404 请求会经过中间件吗？
3. 认证为什么放依赖不放中间件？

<details><summary>答案</summary>

1. 剩下的整条处理链（内层中间件加路由），不是单个路由。
2. 会，中间件在路由匹配外层。
3. 需要进 OpenAPI、按路由开关、抛语义化 401。

</details>

## 总结

- **洋葱模型**：请求从外层中间件穿到路由，响应再原路穿回。
- **写法一：装饰器**：`@app.middleware("http")` 装饰一个 `async def f(request, call_next)` 函数，最直观，适合简单逻辑。
- **写法二：类**：继承 `BaseHTTPMiddleware` 或写纯 ASGI 中间件类，用 `app.add_middleware(类, 参数...)` 注册，适合可复用、可配置的组件。
