---
title: "静态文件：挂载图片、CSS 与上传目录"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 48
slug: stage1-48-static-files
summary: "StaticFiles 把一个目录挂到某个 URL 前缀下，目录里的文件按相对路径直接访问。图片、CSS、JS、用户上传文件都走它。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 48-static-files</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/static-files/">https://fastapi.tiangolo.com/tutorial/static-files/</a></small>

## 本节目标

- 会用 app.mount() 把 StaticFiles 挂载到指定路径提供静态文件。
- 能说清挂载是添加独立子应用处理全部子路径，不进主应用的 OpenAPI 文档。
- 知道 directory、name 等参数可按应用需求调整。
- 知道托管前端时改用 app.frontend()，它底层也是 StaticFiles。

<details>
<summary>核心要点速览</summary>

- **app.mount 挂载**：`app.mount("/static", StaticFiles(directory="static"), name="static")`，`/static/logo.png` 对应 `static/logo.png`。
- **name 给 url_for 用**：命名后模板/代码里 `request.url_for("static", path="logo.png")` 生成 URL，前缀改了不用全局替换。
- **html=True 找 index**：挂载时 `html=True`，访问目录路径返回其中的 `index.html`，适合挂纯静态小站。
- **目录必须存在**：默认启动时检查目录，缺失直接报错；`check_dir=False` 可推迟，但请求时缺失会 500，慎用。
- **挂载顺序有讲究**：mount 匹配前缀下全部路径，放在 API 路由之后注册，避免把本该走路由的路径吞掉。
- **别挂敏感目录**：挂载目录里的一切都可被直接访问，`.env`、数据库文件、源码绝不能放进去；上传目录也要防脚本文件被当静态资源下载。
- **缓存靠文件名哈希**：静态资源长缓存的前提是文件名带内容哈希（如 app.a1b2.js），改内容换文件名；同名文件更新会被浏览器缓存挡住。

</details>

你可以使用 `StaticFiles` 从目录中自动提供静态文件。

> **提示**
>
> 如果你需要托管前端，请改用 `app.frontend()`，可在[前端](https://fastapi.tiangolo.com/zh/tutorial/frontend/)中阅读相关内容。
>
> `app.frontend()` 底层使用 `StaticFiles`，并为前端提供了几个额外优势，例如处理客户端路由。

## 使用 `StaticFiles`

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

### 什么是“挂载”（Mounting）

“挂载”表示在特定路径添加一个完全“独立”的应用，然后负责处理所有子路径。

这与使用 `APIRouter` 不同，因为挂载的应用是完全独立的。主应用的 OpenAPI 和文档不会包含已挂载应用的任何内容，等等。

你可以在[高级用户指南](https://fastapi.tiangolo.com/zh/advanced/)中了解更多。

## 细节

第一个 `"/static"` 指的是这个“子应用”将被“挂载”到的子路径。因此，任何以 `"/static"` 开头的路径都会由它处理。

`directory="static"` 指的是包含你的静态文件的目录名称。

`name="static"` 为它提供了一个可被 **FastAPI** 内部使用的名称。

这些参数都可以不是“`static`”，请根据你的应用需求和具体细节进行调整。

## 更多信息

更多细节和选项请查阅 [Starlette 的静态文件文档](https://starlette.dev/staticfiles/)。

## 总结

- **app.mount 挂载**：`app.mount("/static", StaticFiles(directory="static"), name="static")`，`/static/logo.png` 对应 `static/logo.png`。
- **name 给 url_for 用**：命名后模板/代码里 `request.url_for("static", path="logo.png")` 生成 URL，前缀改了不用全局替换。
- **html=True 找 index**：挂载时 `html=True`，访问目录路径返回其中的 `index.html`，适合挂纯静态小站。
