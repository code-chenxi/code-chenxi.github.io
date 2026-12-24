---
title: "CORS 跨域：让浏览器前端能调你的 API"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 42
slug: stage1-brief-40-cors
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

### 看图学示例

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

### 看图学示例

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

## 项目对照（agent-starter）

agent-starter 将来配一个网页聊天界面时，前端开发服务器（Vite 默认 5173）和 API（8000）必然跨域。
联调期把 `http://localhost:5173` 加进白名单即可；部署同域后（47 节把前端挂进 FastAPI）CORS 问题自然消失。

## 一问一答

1. curl 能调通、浏览器调不通，最可能是什么？
2. allow_credentials=True 时 allow_origins 能写 * 吗？
3. CORS 能防住攻击者刷接口吗？

<details><summary>答案</summary>

1. CORS 未放行前端来源，预检被拒。
2. 不能，浏览器拒绝该组合，必须写具体域名。
3. 不能，它只约束浏览器 JS，防刷靠认证与限流。

</details>

## 总结

- **跨域只卡浏览器**：前端页面在 `localhost:5173`、API 在 `localhost:8000`，端口不同即跨域。
- **预检请求 OPTIONS**：带 `Authorization` 头或 JSON 的跨域请求，浏览器先发一个 OPTIONS 预检问服务端许不允许，许可了才发真请求。
- **allow_origins 写具体域名**：生产环境列白名单如 `["https://example.com"]`。
