---
title: "中间件：在每个请求前后插一手"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 41
slug: stage1-brief-39-middleware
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

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/middleware/)。

你可以向 **FastAPI** 应用添加中间件。

“中间件”是一个函数，它会在每个特定的*路径操作*处理每个**请求**之前运行，也会在返回每个**响应**之前运行。

要创建中间件，你可以在函数的顶部使用装饰器 `@app.middleware("http")`。

官方本节结构：

- 创建中间件
- 在 `response` 之前与之后
- 多个中间件的执行顺序
- 其他中间件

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

agent-starter 接真实模型后，每次 `/agent` 调用耗时和 token 用量都值得记录。
中间件统一打请求日志（路径、状态码、耗时），不用在每个路由里复制粘贴；排查慢请求时先看 `X-Process-Time`。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 中间件和依赖的适用区别是什么？
2. 两个中间件谁先执行？
3. 为什么流式接口要小心 BaseHTTPMiddleware？

<details><summary>答案</summary>

1. 中间件全局无条件执行；依赖由路由声明，可进 OpenAPI，适合认证等按需逻辑。
2. 后添加的在外层，请求时先执行、响应时后执行。
3. 它可能缓冲整个响应体，破坏逐块推送。

</details>

## 总结

- **洋葱模型**：请求从外层中间件穿到路由，响应再原路穿回。
- **写法一：装饰器**：`@app.middleware("http")` 装饰一个 `async def f(request, call_next)` 函数，最直观，适合简单逻辑。
- **写法二：类**：继承 `BaseHTTPMiddleware` 或写纯 ASGI 中间件类，用 `app.add_middleware(类, 参数...)` 注册，适合可复用、可配置的组件。
