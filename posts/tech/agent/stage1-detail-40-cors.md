---
title: "CORS 跨域：让浏览器前端能调你的 API"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 42
slug: stage1-detail-40-cors
summary: "浏览器同源策略默认禁止网页跨域调接口。CORS 是服务端通过响应头主动放行指定来源的机制，只影响浏览器，不影响 curl 和后端调用。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 40-cors</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/cors/">https://fastapi.tiangolo.com/tutorial/cors/</a></small>

浏览器同源策略默认禁止网页跨域调接口。CORS 是服务端通过响应头**主动放行**指定来源的机制，只影响浏览器，不影响 curl 和后端调用。 FastAPI 用内置 `CORSMiddleware` 配置允许的来源、方法、请求头，预检请求由它自动应答。

## 本节目标

- 能配置 CORSMiddleware 白名单
- 知道预检 OPTIONS 由中间件自动应答
- 知道带凭据不能用 *、自定义头要 expose

## 核心要点速览

- **跨域只卡浏览器**：前端页面在 `localhost:5173`、API 在 `localhost:8000`，端口不同即跨域。Postman/curl 不受影响，所以「接口测着好好的、前端就是调不通」多半是 CORS。
- **预检请求 OPTIONS**：带 `Authorization` 头或 JSON 的跨域请求，浏览器先发一个 OPTIONS 预检问服务端许不允许，许可了才发真请求。中间件自动处理预检。
- **allow_origins 写具体域名**：生产环境列白名单如 `["https://example.com"]`。`["*"]` 全放行只适合公开只读 API 或本地开发。
- **带凭据不能用 ***：`allow_credentials=True`（带 Cookie/Authorization）时，`allow_origins` 必须是具体域名，浏览器会拒绝 `*` 与凭据的组合。
- **方法与头也要放行**：`allow_methods`、`allow_headers` 控制预检放行范围；图省事可写 `["*"]`，但要清楚自己在放行什么。
- **响应头默认读不到**：前端 JS 只能读少数简单响应头；要读 `X-Process-Time` 这类自定义头，需 `expose_headers` 显式暴露。
- **CORS 不是安全防线**：它只约束浏览器里的 JS，攻击者用 curl 照样能调。真正的防线是 35–38 节的认证，CORS 只是兼容性配置。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/cors/)。增补内容单独标注，不与官方混排。

[CORS 或者「跨域资源共享」](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS) 指浏览器中运行的前端拥有与后端通信的 JavaScript 代码，而后端处于与前端不同的「源」的情况。

### 源

源是协议（`http`，`https`）、域（`myapp.com`，`localhost`，`localhost.tiangolo.com`）以及端口（`80`、`443`、`8080`）的组合。

因此，这些都是不同的源：

- `http://localhost`
- `https://localhost`
- `http://localhost:8080`

即使它们都在 `localhost` 中，但是它们使用不同的协议或者端口，所以它们都是不同的「源」。

### 步骤

假设你的浏览器中有一个前端运行在 `http://localhost:8080`，并且它的 JavaScript 正在尝试与运行在 `http://localhost` 的后端通信（因为我们没有指定端口，浏览器会采用默认的端口 `80`）。

然后，浏览器会向 `:80` 的后端发送一个 HTTP `OPTIONS` 请求，如果后端发送适当的 headers 来授权来自这个不同源（`http://localhost:8080`）的通信，那么运行在 `:8080` 的浏览器就会允许前端中的 JavaScript 向 `:80` 的后端发送请求。

为此，`:80` 的后端必须有一个「允许的源」列表。

在这种情况下，它必须包含 `http://localhost:8080`，这样 `:8080` 的前端才能正常工作。

### 通配符

也可以使用 `"*"`（一个「通配符」）声明这个列表，表示全部都是允许的。

但这仅允许某些类型的通信，不包括所有涉及凭据的内容：比如 Cookies，以及那些使用 Bearer 令牌的 Authorization 请求头等。

因此，为了一切都能正常工作，最好显式地指定允许的源。

### 使用 `CORSMiddleware`

你可以在 **FastAPI** 应用中使用 `CORSMiddleware` 来配置它。

- 导入 `CORSMiddleware`。
- 创建一个允许的源列表（由字符串组成）。
- 将其作为「中间件」添加到你的 **FastAPI** 应用中。

你也可以指定后端是否允许：

- 凭证（Authorization 请求头、Cookies 等）。
- 特定的 HTTP 方法（`POST`，`PUT`）或者使用通配符 `"*"` 允许所有方法。
- 特定的 HTTP 请求头或者使用通配符 `"*"` 允许所有请求头。

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = [
    "http://localhost.tiangolo.com",
    "https://localhost.tiangolo.com",
    "http://localhost",
    "http://localhost:8080",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def main():
    return {"message": "Hello World"}
```

默认情况下，这个 `CORSMiddleware` 实现所使用的默认参数较为保守，所以你需要显式地启用特定的源、方法或者 headers，以便浏览器能够在跨域上下文中使用它们。

支持以下参数：

- `allow_origins` - 一个允许跨域请求的源列表。例如 `['https://example.org', 'https://www.example.org']`。你可以使用 `['*']` 允许任何源。
- `allow_origin_regex` - 一个正则表达式字符串，匹配的源允许跨域请求。例如 `'https://.*\.example\.org'`。
- `allow_methods` - 一个允许跨域请求的 HTTP 方法列表。默认为 `['GET']`。你可以使用 `['*']` 来允许所有标准方法。
- `allow_headers` - 一个允许跨域请求的 HTTP 请求头列表。默认为 `[]`。你可以使用 `['*']` 允许所有的请求头。`Accept`、`Accept-Language`、`Content-Language` 以及 `Content-Type` 这几个请求头在[简单 CORS 请求](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#simple_requests)中总是被允许。
- `allow_credentials` - 指示跨域请求支持 cookies。默认是 `False`。 当 `allow_credentials` 设为 `True` 时，`allow_origins`、`allow_methods` 和 `allow_headers` 都不能设为 `['*']`。它们必须[显式指定](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS#credentialed_requests_and_wildcards)。
- `expose_headers` - 指示可以被浏览器访问的响应头。默认为 `[]`。
- `max_age` - 设定浏览器缓存 CORS 响应的最长时间，单位是秒。默认为 `600`。

中间件响应两种特定类型的 HTTP 请求...

#### CORS 预检请求

这是些带有 `Origin` 和 `Access-Control-Request-Method` 请求头的 `OPTIONS` 请求。

在这种情况下，中间件将拦截传入的请求并进行响应，出于提供信息的目的返回一个使用了适当的 CORS headers 的 `200` 或 `400` 响应。

#### 简单请求

任何带有 `Origin` 请求头的请求。在这种情况下，中间件将像平常一样传递请求，但是在响应中包含适当的 CORS headers。

### 更多信息

更多关于 CORS 的信息，请查看 [Mozilla CORS 文档](https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS)。

> **技术细节**
>
> 你也可以使用 `from starlette.middleware.cors import CORSMiddleware`。
>
> 出于方便，**FastAPI** 在 `fastapi.middleware` 中为开发者提供了几个中间件。但是大多数可用的中间件都是直接来自 Starlette。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI<br>
from fastapi.middleware.cors import CORSMiddleware<br>
<br>
app = FastAPI()<br>
app.add_middleware(<br>
&nbsp;&nbsp;&nbsp;&nbsp;CORSMiddleware,<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">allow_origins=[&quot;http://localhost:5173&quot;]</span>,  # 前端开发服务器<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">allow_credentials=True</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;allow_methods=[&quot;GET&quot;, &quot;POST&quot;],<br>
&nbsp;&nbsp;&nbsp;&nbsp;allow_headers=[&quot;Authorization&quot;, &quot;Content-Type&quot;],<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">expose_headers=[&quot;X-Process-Time&quot;]</span>,<br>
)<br>
<br>
@app.get(&quot;/ping&quot;)<br>
async def ping():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;pong&quot;: True}
</div>

## 项目对照（agent-starter）（增补）

agent-starter 联调期的 CORS 配置：白名单只放前端开发地址，`allow_headers` 含 Authorization（JWT 要用），
`expose_headers` 暴露计时头方便前端展示耗时。等 47 节把前端构建产物挂到 FastAPI 同域 serving 后，生产环境可以收紧甚至去掉 CORS 中间件，减少一层配置面。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 预检请求用什么方法、带什么信息？
2. allow_origins 匹配要注意什么？
3. 同域部署后还需要 CORS 吗？

<details><summary>答案</summary>

1. OPTIONS，带 Origin 与 Access-Control-Request-Method 等。
2. 逐字匹配协议+域名+端口，不带末尾斜杠。
3. 不需要，CORS 只处理跨域场景。

</details>

## 总结

- **跨域只卡浏览器**：前端页面在 `localhost:5173`、API 在 `localhost:8000`，端口不同即跨域。
- **预检请求 OPTIONS**：带 `Authorization` 头或 JSON 的跨域请求，浏览器先发一个 OPTIONS 预检问服务端许不允许，许可了才发真请求。
- **allow_origins 写具体域名**：生产环境列白名单如 `["https://example.com"]`。
