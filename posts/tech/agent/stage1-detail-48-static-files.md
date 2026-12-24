---
title: "静态文件：挂载图片、CSS 与上传目录"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 50
slug: stage1-detail-48-static-files
summary: "StaticFiles 把一个目录挂到某个 URL 前缀下，目录里的文件按相对路径直接访问。图片、CSS、JS、用户上传文件都走它。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 48-static-files</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/static-files/">https://fastapi.tiangolo.com/tutorial/static-files/</a></small>

`StaticFiles` 把一个目录挂到某个 URL 前缀下，目录里的文件按相对路径直接访问。图片、CSS、JS、用户上传文件都走它。 和 47 节 frontend() 的区别：StaticFiles 是通用挂载，没有 SPA fallback 等前端框架约定。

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

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/static-files/)。增补内容单独标注，不与官方混排。

你可以使用 `StaticFiles` 从目录中自动提供静态文件。

> **提示**
>
> 如果你需要托管前端，请改用 `app.frontend()`，可在[前端](https://fastapi.tiangolo.com/zh/tutorial/frontend/)中阅读相关内容。
>
> `app.frontend()` 底层使用 `StaticFiles`，并为前端提供了几个额外优势，例如处理客户端路由。

### 使用 `StaticFiles`

- 导入 `StaticFiles`。
- 将一个 `StaticFiles()` 实例“挂载”（Mount）到指定路径。

```python
from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")
```

> **技术细节**
>
> 你也可以用 `from starlette.staticfiles import StaticFiles`。
>
> **FastAPI** 提供了和 `starlette.staticfiles` 相同的 `fastapi.staticfiles`，只是为了方便你这个开发者。但它确实直接来自 Starlette。

#### 什么是“挂载”（Mounting）

“挂载”表示在特定路径添加一个完全“独立”的应用，然后负责处理所有子路径。

这与使用 `APIRouter` 不同，因为挂载的应用是完全独立的。主应用的 OpenAPI 和文档不会包含已挂载应用的任何内容，等等。

你可以在[高级用户指南](https://fastapi.tiangolo.com/zh/advanced/)中了解更多。

### 细节

第一个 `"/static"` 指的是这个“子应用”将被“挂载”到的子路径。因此，任何以 `"/static"` 开头的路径都会由它处理。

`directory="static"` 指的是包含你的静态文件的目录名称。

`name="static"` 为它提供了一个可被 **FastAPI** 内部使用的名称。

这些参数都可以不是“`static`”，请根据你的应用需求和具体细节进行调整。

### 更多信息

更多细节和选项请查阅 [Starlette 的静态文件文档](https://starlette.dev/staticfiles/)。

## 代码标注图（增补）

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

## 项目对照（agent-starter）（增补）

agent-starter 静态文件规划：前端构建产物走 47 节 frontend()；用户上传附件单独目录挂 `/files` 并做类型/大小校验与随机命名；
生成的图表图片等产物放独立输出目录挂载只读。三个目录互不混放，挂载前逐个确认里面没有不该公开的文件。
上传接口的校验清单：扩展名白名单、大小上限、随机文件名、存入后记录元数据到数据库（41 节）。
下载走挂载直链还是鉴权接口，取决于文件是否公开：公开附件直链省事，
私有文件必须走带 current_user 依赖的下载接口，校验归属后再 FileResponse 返回。
这条界线在设计上传功能时先定好，后补鉴权往往要改前端全部链接。
定期清理无主文件：数据库记录与磁盘文件对账，删掉过期且无引用的，
避免上传目录只涨不消。清理任务可放后台任务（45 节）低频执行，
但删除前先记录清单，误删能追溯。
清理结果写日志，异常时能定位是哪一轮删的。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. mount 为什么要放在 API 路由之后？
2. html=True 适合什么？
3. 上传文件直链的风险举一例？

<details><summary>答案</summary>

1. 前缀匹配覆盖面大，先注册会抢走本该走路由的路径。
2. 挂纯静态站，目录路径返回 index.html。
3. HTML/SVG 存储型 XSS，或敏感文件被猜名下载。

</details>

## 总结

- **app.mount 挂载**：`app.mount("/static", StaticFiles(directory="static"), name="static")`，`/static/logo.png` 对应 `static/logo.png`。
- **name 给 url_for 用**：命名后模板/代码里 `request.url_for("static", path="logo.png")` 生成 URL，前缀改了不用全局替换。
- **html=True 找 index**：挂载时 `html=True`，访问目录路径返回其中的 `index.html`，适合挂纯静态小站。
