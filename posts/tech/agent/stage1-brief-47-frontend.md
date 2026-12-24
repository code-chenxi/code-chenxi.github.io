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

前端框架（Vue/React + Vite 等）构建后产出一堆静态文件。`app.frontend()` 把这个目录挂到 FastAPI 上，**一个进程同时 serve 页面和 API**。
API 路由优先匹配，匹配不到才去找前端文件；SPA 的前端路由靠 fallback 回退到 `index.html`。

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

## 分段学

### 看图学示例

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/api/health")
async def health():
    return {"status": "ok"}

# dist 是前端 npm run build 的产物目录
app.frontend("/", directory="dist", fallback="index.html")
```

### 看图学示例

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/api/health")
async def health():
    return {"status": "ok"}

# dist 是前端 npm run build 的产物目录
app.frontend("/", directory="dist", fallback="index.html")
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">/api 前缀</b>：接口统一 /api 前缀，和前端页面路由分开不冲突。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">app.frontend</b>：挂载前端构建产物，fallback 让 SPA 路由刷新不 404。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">async def health</b>：API 接口照常写，前端挂载不影响接口路由。</span></div></div>
</div>

## 项目对照（agent-starter）

agent-starter 将来做网页聊天界面：前端构建出 dist，FastAPI 一挂，部署只剩一个进程一个端口。
开发期前端用 Vite 热更新、API 单独跑，靠代理转发 `/api`；上线切到 frontend() 同域 serving，代码不用改。

## 一问一答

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
