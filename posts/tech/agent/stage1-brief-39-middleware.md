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

中间件是包在所有路由外面的一层：请求进来先过它，响应出去再过它。计时、日志、加响应头这类**每个接口都要做**的事放这里。
和依赖的区别：依赖是某个路由主动声明的，中间件是全局无条件执行的，连 404 的请求也会经过。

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

## 分段学

### 看图学示例

```python
import time
from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def add_process_time(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)          # 路由在这里执行
    elapsed = time.perf_counter() - start
    response.headers["X-Process-Time"] = f"{elapsed:.4f}"
    return response

@app.get("/ping")
async def ping():
    return {"pong": True}
```

### 看图学示例

```python
import time
from fastapi import FastAPI, Request

app = FastAPI()

@app.middleware("http")
async def add_process_time(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)          # 路由在这里执行
    elapsed = time.perf_counter() - start
    response.headers["X-Process-Time"] = f"{elapsed:.4f}"
    return response

@app.get("/ping")
async def ping():
    return {"pong": True}
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">@app.middleware(&quot;http&quot;)</b>：中间件包住所有请求：进路由前、响应返回后都能插手。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">await call_next(request)</b>：这一行真正执行路由，前后代码分别是请求前/响应后处理。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">X-Process-Time 头</b>：把耗时写进响应头，典型中间件用途。</span></div></div>
</div>

## 项目对照（agent-starter）

agent-starter 接真实模型后，每次 `/agent` 调用耗时和 token 用量都值得记录。
中间件统一打请求日志（路径、状态码、耗时），不用在每个路由里复制粘贴；排查慢请求时先看 `X-Process-Time`。

## 一问一答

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
