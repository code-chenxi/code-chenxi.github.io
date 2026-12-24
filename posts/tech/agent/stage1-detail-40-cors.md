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

浏览器同源策略默认禁止网页跨域调接口。CORS 是服务端通过响应头**主动放行**指定来源的机制，只影响浏览器，不影响 curl 和后端调用。
FastAPI 用内置 `CORSMiddleware` 配置允许的来源、方法、请求头，预检请求由它自动应答。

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

## 分段学

### 代码骨架

先看骨架，再逐节拆解。

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # 前端开发服务器
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["X-Process-Time"],
)

@app.get("/ping")
async def ping():
    return {"pong": True}
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">allow_origins 白名单</b>：只放行列出的来源，协议+域名+端口逐字匹配。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">allow_credentials=True</b>：允许带 Cookie/Authorization 时，origins 不能用 *。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">expose_headers</b>：前端 JS 默认读不到自定义响应头，要显式暴露。</span></div></div>
</div>

### 同源策略与预检

同源指协议、域名、端口三者全同。跨域请求分两类：简单请求（GET、简单头）直接发，浏览器看响应头决定是否把结果给 JS；非简单请求（带 Authorization、Content-Type 为 JSON 等）先发 OPTIONS 预检，带 `Origin` 和 `Access-Control-Request-Method`，服务端回 `Access-Control-Allow-*` 头表示许可，浏览器才发真请求。理解预检，就理解了为什么后端日志里每个请求前面多一个 OPTIONS。

### CORSMiddleware 配置逐项看

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["Authorization", "Content-Type"],
    expose_headers=["X-Process-Time"],
    max_age=600,
)
```

- `allow_origins`：白名单，逐字匹配含协议和端口，末尾不要带斜杠。
- `allow_credentials`：是否允许带 Cookie/凭据，为 True 时 origins 不能是 `*`。
- `allow_methods/allow_headers`：预检放行的方法和请求头。
- `expose_headers`：允许前端 JS 读取的响应头。
- `max_age`：预检结果缓存秒数，减少 OPTIONS 次数。

### 正则放行与多环境

来源多变时可用 `allow_origin_regex`，如放行所有子域名。但正则写宽了等于全放行，要收紧。更常见的做法是按环境配置：本地开发放行 localhost 几个端口，生产只放行正式域名，配置从环境变量读，不要把开发白名单带上线。

### 常见报错对照

浏览器控制台报 `blocked by CORS policy: No 'Access-Control-Allow-Origin' header`，说明来源不在白名单或中间件没加；报凭据相关错误，多半是 `allow_credentials=True` 配了 `*`；请求发出了但 JS 读不到自定义响应头，是漏了 `expose_headers`。排查时先看预检 OPTIONS 的响应头，比猜代码快。

### 和认证的关系

CORS 放行只代表浏览器愿意把响应交给 JS，不代表请求可信。带 JWT 的跨域请求，预检不带 Authorization（预检本身不认证），真请求才带。认证依赖（38 节）照常校验，两层互不替代：CORS 管兼容，认证管安全。

### 示例验证点

示例用 TestClient 模拟浏览器：带白名单 Origin 的预检 OPTIONS 应返回放行头；带陌生 Origin 的预检不应出现放行头；真请求带 Origin 时响应带 `Access-Control-Allow-Origin` 且回显具体域名而非 `*`（因为开了凭据）。

### 常见坑

- 生产环境 `allow_origins=["*"]` 又开凭据，浏览器直接拒绝且配置形同虚设。
- 白名单写成 `localhost:5173` 漏协议、或末尾带斜杠，逐字匹配不上。
- 把 CORS 当安全措施，以为关了跨域就没人能刷接口。
- 前端读不到自定义响应头，忘了 `expose_headers`。

## 项目对照（agent-starter）

agent-starter 联调期的 CORS 配置：白名单只放前端开发地址，`allow_headers` 含 Authorization（JWT 要用），
`expose_headers` 暴露计时头方便前端展示耗时。等 47 节把前端构建产物挂到 FastAPI 同域 serving 后，生产环境可以收紧甚至去掉 CORS 中间件，减少一层配置面。

## 一问一答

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
