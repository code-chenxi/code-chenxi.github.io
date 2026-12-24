---
title: "前端集成：把构建产物挂进 FastAPI"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 49
slug: stage1-brief-47-frontend
summary: "前端框架（Vue/React + Vite 等）构建后产出一堆静态文件。app.frontend() 把这个目录挂到 FastAPI 上，一个进程同时 serve 页面和 API。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 47-frontend</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/frontend/">https://fastapi.tiangolo.com/tutorial/frontend/</a></small>

前端框架（Vue/React + Vite 等）构建后产出一堆静态文件。`app.frontend()` 把这个目录挂到 FastAPI 上，**一个进程同时 serve 页面和 API**。 API 路由优先匹配，匹配不到才去找前端文件；SPA 的前端路由靠 fallback 回退到 `index.html`。

## 本节目标

- 能把前端构建产物挂到 FastAPI
- 知道 SPA fallback 的作用

## 核心要点速览

- **app.frontend 挂目录**：`app.frontend("/", directory="dist")`，请求 `/assets/app.js` 就返回 `dist/assets/app.js`。
- **API 路由优先**：FastAPI 先匹配正常路由，匹配不到才查前端文件，所以 API 路径不会被静态文件抢走。
- **SPA fallback**：`fallback="index.html"`（默认 auto 多数情况自动处理）：访问 `/dashboard/settings` 这种前端路由时返回 index.html，由前端框架接管渲染。
- **fallback 只对页面导航**：仅 GET/HEAD 且 Accept 含 text/html 时回退；缺失的 JS/CSS/图片仍 404，POST 到前端路径也 404，不会把接口错误吞掉。
- **404.html 自动识别**：目录里有 `404.html` 时 auto 模式用它做未找到页面并保持 404 状态，适合静态站生成器。
- **check_dir 控制启动检查**：默认 auto：开发环境目录缺失只警告，生产直接报错。构建产物后到时可 `check_dir=False`，但请求时目录仍缺会报错。
- **同域免 CORS**：页面与 API 同域后，40 节的跨域配置在生产可去掉；开发期仍用 Vite dev server + 代理或 CORS 联调。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/frontend/)。

你可以使用 `app.frontend()`（或 `router.frontend()`）来提供静态前端应用。

这对会生成静态文件的前端工具很有用，例如使用 Vite 的 React、TanStack Router、Astro、Vue、Svelte、Angular、Solid 等。

使用这些工具时，通常会有一个构建前端的步骤，命令类似：

官方本节结构：

- 提供前端服务
- 客户端路由
- 自定义 404 页面
- 自动 Fallback
- 禁用 Fallback
- 检查目录
- 与 `APIRouter` 一起使用
- 依赖项和中间件
- 仅限静态构建输出

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI<br>
<br>
app = FastAPI()<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/api/health&quot;)</span><br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">async def health():</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;status&quot;: &quot;ok&quot;}<br>
<br>
# dist 是前端 npm run build 的产物目录<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">app.frontend(&quot;/&quot;, directory=&quot;dist&quot;, fallback=&quot;index.html&quot;)</span>
</div>

## 项目对照（agent-starter）（增补）

agent-starter 将来做网页聊天界面：前端构建出 dist，FastAPI 一挂，部署只剩一个进程一个端口。
开发期前端用 Vite 热更新、API 单独跑，靠代理转发 `/api`；上线切到 frontend() 同域 serving，代码不用改。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 访问前端路由 /dashboard/settings 返回什么？
2. 缺失的 JS 文件会回退 index.html 吗？
3. API 与前端文件同名路径谁优先？

<details><summary>答案</summary>

1. fallback 的 index.html，由前端框架渲染对应页面。
2. 不会，只有接受 HTML 的 GET/HEAD 导航请求才回退，静态资源缺失仍 404。
3. API 路由优先匹配。

</details>

## 总结

- **app.frontend 挂目录**：`app.frontend("/", directory="dist")`，请求 `/assets/app.js` 就返回 `dist/assets/app.js`。
- **API 路由优先**：FastAPI 先匹配正常路由，匹配不到才查前端文件，所以 API 路径不会被静态文件抢走。
- **SPA fallback**：`fallback="index.html"`（默认 auto 多数情况自动处理）：访问 `/dashboard/settings` 这种前端路由时返回 index.html，由前端框架接管渲染。
