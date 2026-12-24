---
title: "静态文件：挂载图片、CSS 与上传目录"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 50
slug: stage1-brief-48-static-files
summary: "StaticFiles 把一个目录挂到某个 URL 前缀下，目录里的文件按相对路径直接访问。图片、CSS、JS、用户上传文件都走它。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 48-static-files</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/static-files/">https://fastapi.tiangolo.com/tutorial/static-files/</a></small>

`StaticFiles` 把一个目录挂到某个 URL 前缀下，目录里的文件按相对路径直接访问。图片、CSS、JS、用户上传文件都走它。
和 47 节 frontend() 的区别：StaticFiles 是通用挂载，没有 SPA fallback 等前端框架约定。

## 本节目标

- 能 mount 静态目录
- 能用 url_for 生成静态 URL

## 核心要点速览

- **app.mount 挂载**：`app.mount("/static", StaticFiles(directory="static"), name="static")`，`/static/logo.png` 对应 `static/logo.png`。
- **name 给 url_for 用**：命名后模板/代码里 `request.url_for("static", path="logo.png")` 生成 URL，前缀改了不用全局替换。
- **html=True 找 index**：挂载时 `html=True`，访问目录路径返回其中的 `index.html`，适合挂纯静态小站。
- **目录必须存在**：默认启动时检查目录，缺失直接报错；`check_dir=False` 可推迟，但请求时缺失会 500，慎用。
- **挂载顺序有讲究**：mount 匹配前缀下全部路径，放在 API 路由之后注册，避免把本该走路由的路径吞掉。
- **别挂敏感目录**：挂载目录里的一切都可被直接访问，`.env`、数据库文件、源码绝不能放进去；上传目录也要防脚本文件被当静态资源下载。
- **缓存靠文件名哈希**：静态资源长缓存的前提是文件名带内容哈希（如 app.a1b2.js），改内容换文件名；同名文件更新会被浏览器缓存挡住。

## 分段学

### 看图学示例

```python
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles

app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/logo-url")
async def logo_url(request: Request):
    return {"url": str(request.url_for("static", path="logo.png"))}
```

### 看图学示例

```python
from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles

app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/logo-url")
async def logo_url(request: Request):
    return {"url": str(request.url_for("static", path="logo.png"))}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI, Request<br>
from fastapi.staticfiles import StaticFiles<br>
<br>
app = FastAPI()<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">app.mount(&quot;/static&quot;, StaticFiles(directory=&quot;static&quot;), name=&quot;static&quot;)</span><br>
<br>
@app.get(&quot;/logo-url&quot;)<br>
async def logo_url(request: Request):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;url&quot;: str(<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">request.url_for(&quot;static&quot;, path=&quot;logo.png&quot;)</span>)}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">app.mount + StaticFiles</b>：把目录挂到 /static 下直接 serving，name 用于反查 URL。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">url_for</b>：按挂载名生成静态文件 URL，不手拼路径。</span></div></div>
</div>

## 项目对照（agent-starter）

agent-starter 若支持用户上传附件或展示生成的图片，把上传目录挂到 `/files` 即可下载预览；
但上传文件要校验类型与大小、文件名随机化，挂载目录与代码目录隔离，别给路径穿越留机会。

## 一问一答

1. StaticFiles 与 app.frontend() 怎么选？
2. name 参数的作用？
3. 为什么挂载目录不能放 .env？

<details><summary>答案</summary>

1. 构建产物用 frontend()，通用文件目录用 StaticFiles。
2. 给挂载命名，供 url_for 按名生成 URL。
3. 目录内文件可被直接访问，等于公开密钥。

</details>

## 总结

- **app.mount 挂载**：`app.mount("/static", StaticFiles(directory="static"), name="static")`，`/static/logo.png` 对应 `static/logo.png`。
- **name 给 url_for 用**：命名后模板/代码里 `request.url_for("static", path="logo.png")` 生成 URL，前缀改了不用全局替换。
- **html=True 找 index**：挂载时 `html=True`，访问目录路径返回其中的 `index.html`，适合挂纯静态小站。
