---
title: "第一步：创建应用与第一个接口 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 3
slug: stage1-brief-01-first-steps
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/first-steps/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 01-first-steps</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/first-steps/">https://fastapi.tiangolo.com/tutorial/first-steps/</a></small>

## 本节目标

- 能在 Windows 上用 uv 装好 FastAPI 并用 `uv run fastapi dev` 跑起官方最小示例
- 能装 FastAPI 技能并验证
- 知道 `@app.get` 路径操作装饰器与函数的对应关系
- 能在浏览器查看 `/`、`/docs`、`/redoc` 并知道各自是什么
- 知道返回值自动转 JSON

## 核心要点速览

<details><summary>点击展开核心要点速览</summary>

- **`app = FastAPI()` 是应用实例**，所有路由都挂在它上面；uvicorn 启动时找的就是这个变量（`uvicorn app:app` 前一个是模块、后一个是变量名）。
- **`@app.get("/health")` 是路径操作装饰器**：get/post/put/delete 对应 HTTP 方法，括号里是路径；被装饰的函数叫路径操作函数。
- **返回 dict/list/str/int 都会自动转 JSON**，不用自己 json.dumps，也不用设 Content-Type。
- **装饰器在导入时就完成注册**：函数定义处执行 `@app.get(...)` 即把路由登记进 app，请求来了按路径+方法匹配。
- **同一路径不同方法可以各写一个函数**，如 GET /items 查、POST /items 建，互不干扰。
- **启动命令 `uvicorn app:app --reload`**：--reload 改代码自动重启，只适合开发；本仓库示例用 TestClient，不起真服务器。
- **和 Spring 对照**：`@app.get` ≈ `@GetMapping`，返回 dict ≈ 返回对象被 Jackson 序列化，uvicorn ≈ 内嵌 Tomcat。

</details>

## 安装与环境准备

这一节全部按官方文档来，先在自己电脑上把 FastAPI 装好、跑起来，再看后面的讲解。官方教程用 `uv` 管理项目和依赖（[官方安装说明](https://fastapi.tiangolo.com/zh/tutorial/#install-fastapi)），下面就按 uv 路线走。

<details class="fold-quote"><summary>改用 pip</summary>

如果你更喜欢手动管理虚拟环境和包，请创建并激活一个虚拟环境，然后使用 `pip install "fastapi[standard]"` 安装 FastAPI。

阅读[虚拟环境指南](https://fastapi.tiangolo.com/zh/virtual-environments/)了解详细步骤。

</details>

### 第 1 步：安装 uv

- 适用环境：Windows、PowerShell
- 内容：安装 uv、验证安装结果、更新 uv。
- 官方依据：[uv 安装文档](https://docs.astral.sh/uv/getting-started/installation/)

#### 一、选择安装方式

Windows 下可以使用官方安装脚本或 WinGet 安装，选择其中一种即可。

##### 使用官方安装脚本

打开 PowerShell，执行：

```powershell
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```

命令会下载并执行 uv 官方安装脚本。

安装完成后，关闭当前 PowerShell 窗口，再重新打开一个窗口，检查安装结果：

```powershell
uv --version
```

![uv --version 输出示例](/post-images/01-first-steps-uv-version.png)

如果显示 `uv x.x.x` 形式的版本号，说明当前终端已能找到并运行 uv。这里的 `x.x.x` 是版本号占位符，以实际输出为准。

参考：[官方独立安装脚本说明](https://docs.astral.sh/uv/getting-started/installation/#standalone-installer)、[Windows PowerShell 安装脚本](https://astral.sh/uv/install.ps1)

##### 使用 WinGet

如果电脑已能使用 `winget`，也可以在 PowerShell 中执行：

```powershell
winget install --id=astral-sh.uv -e
```

安装完成后，重新打开 PowerShell，再执行 `uv --version` 检查。

参考：[官方 WinGet 安装说明](https://docs.astral.sh/uv/getting-started/installation/#winget)

#### 二、更新 uv

##### 使用官方脚本安装的 uv

```powershell
uv self update
```

##### 使用 WinGet 安装的 uv

```powershell
winget upgrade --id=astral-sh.uv -e
```

更新方式应与安装方式对应。官方独立安装器安装的 uv 支持自行更新；通过包管理器安装的 uv 应使用对应包管理器更新。

更新后可以再次执行 `uv --version` 查看版本。

参考：[官方更新说明](https://docs.astral.sh/uv/getting-started/installation/#upgrading-uv)

### 第 2 步：用 uv 创建项目

```powershell
uv init awesome-project --bare
cd awesome-project
uv add "fastapi[standard]"
```

<div class="code-annot" style="margin:0 0 18px;text-align:center">
<div style="font-family:'JetBrains Mono',Consolas,monospace;font-size:13.5px;line-height:2.1;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:12px;padding:14px 18px;overflow-x:auto;white-space:nowrap;display:inline-block;text-align:left;max-width:100%">
<span style="border:2.5px dashed #3b82f6;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(59,130,246,.16);color:#3b82f6">uv init</span> <span style="border:2.5px dashed #22c55e;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(34,197,94,.16);color:#22c55e">awesome-project</span> <span style="border:2.5px dashed #f97316;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(249,115,22,.16);color:#f97316">--bare</span><br>
<span style="border:2.5px dashed #a855f7;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(168,85,247,.16);color:#a855f7">cd</span> <span style="border:2.5px dashed #22c55e;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(34,197,94,.16);color:#22c55e">awesome-project</span><br>
<span style="border:2.5px dashed #ec4899;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(236,72,153,.16);color:#ec4899">uv add "fastapi[standard]"</span>
</div>
<div style="margin-top:12px;display:grid;gap:8px;line-height:1.6;text-align:left">
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #3b82f6;border-radius:5px;margin-top:4px;background:rgba(59,130,246,.25)"></span><span><b style="color:#3b82f6">uv init</b>：创建一个新的 Python 项目。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #22c55e;border-radius:5px;margin-top:4px;background:rgba(34,197,94,.25)"></span><span><b style="color:#22c55e">awesome-project</b>：在一个使用此名称的新目录中创建项目。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #f97316;border-radius:5px;margin-top:4px;background:rgba(249,115,22,.25)"></span><span><b style="color:#f97316">--bare</b>：只创建最小的 <code>pyproject.toml</code> 文件，不生成示例 <code>main.py</code>、<code>README.md</code> 或其他文件。你将在本教程的后续步骤中自己创建应用程序文件。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #a855f7;border-radius:5px;margin-top:4px;background:rgba(168,85,247,.25)"></span><span><b style="color:#a855f7">cd awesome-project</b>：会在添加 FastAPI 之前进入新的项目目录。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #3b82f6;border-radius:5px;margin-top:4px;background:rgba(59,130,246,.25)"></span><span><b style="color:#3b82f6">uv</b>：会使用系统中已安装的兼容 Python 版本，或者在需要时下载一个。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ec4899;border-radius:5px;margin-top:4px;background:rgba(236,72,153,.25)"></span><span><b style="color:#ec4899">uv add</b>：会选择 FastAPI 以及 FastAPI 依赖的所有包的兼容版本。它会把确切版本记录到 <code>uv.lock</code> 中，从而可以稍后在另一台计算机上或部署应用程序时安装相同的包版本。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ec4899;border-radius:5px;margin-top:4px;background:rgba(236,72,153,.25)"></span><span><b style="color:#ec4899">锁定项目依赖项</b>：创建或更新此文件称为<a href="https://docs.astral.sh/uv/concepts/projects/sync/"><b>锁定</b>项目依赖项</a>。当你添加包时，<code>uv</code> 会自动执行此操作。</span></div>
</div>
</div>

### 第 3 步：添加 FastAPI

`uv add` 会在 `.venv` 中创建项目的虚拟环境，将 FastAPI 添加到 `pyproject.toml`，并创建 `uv.lock`，以便稍后可以安装相同的包版本。`[standard]` 是官方推荐的标准依赖，包含 `fastapi` 命令行工具，后面启动就靠它；引号不要省。

### 第 4 步：新建 `main.py`，写官方最小示例

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Hello World"}
```

### 第 5 步：启动，浏览器验证

```powershell
uv run fastapi dev main.py
```

看到 `Uvicorn running on http://127.0.0.1:8000` 就说明服务起来了。依次打开三个地址：

- http://127.0.0.1:8000 —— 应看到 `{"message":"Hello World"}`
- http://127.0.0.1:8000/docs —— Swagger UI 交互式 API 文档（下文有官方图）
- http://127.0.0.1:8000/redoc —— ReDoc 备选 API 文档

`fastapi dev` 是开发模式，改代码会自动重启；停服务按 `Ctrl+C`。

三个地址都打开了，安装与环境准备完成，接着往下学。

### 第 6 步：安装 FastAPI 技能（AI Agent 技能）

官方第一步还提到给 AI 编程助手装 FastAPI 技能，装完 FastAPI 后在项目目录运行：

```powershell
uvx library-skills --copy
Test-Path .agents\skills\fastapi
```

<div class="code-annot" style="margin:0 0 18px;text-align:center">
<div style="font-family:'JetBrains Mono',Consolas,monospace;font-size:13.5px;line-height:2.1;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:12px;padding:14px 18px;overflow-x:auto;white-space:nowrap;display:inline-block;text-align:left;max-width:100%">
<span style="border:2.5px dashed #3b82f6;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(59,130,246,.16);color:#3b82f6">uvx</span> <span style="border:2.5px dashed #22c55e;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(34,197,94,.16);color:#22c55e">library-skills</span> <span style="border:2.5px dashed #f97316;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(249,115,22,.16);color:#f97316">--copy</span><br>
<span style="border:2.5px dashed #a855f7;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(168,85,247,.16);color:#a855f7">Test-Path .agents\skills\fastapi</span>
</div>
<div style="margin-top:12px;display:grid;gap:8px;line-height:1.6;text-align:left">
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #3b82f6;border-radius:5px;margin-top:4px;background:rgba(59,130,246,.25)"></span><span><b style="color:#3b82f6">uvx</b>：uv 临时运行工具的命令，不用先把工具装进项目。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #22c55e;border-radius:5px;margin-top:4px;background:rgba(34,197,94,.25)"></span><span><b style="color:#22c55e">library-skills</b>：安装技能的工具，把 FastAPI 技能装到项目里给 AI 编程助手用。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #f97316;border-radius:5px;margin-top:4px;background:rgba(249,115,22,.25)"></span><span><b style="color:#f97316">--copy</b>：Windows 关键：默认符号链接常因权限失败，--copy 直接复制文件绕开。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #a855f7;border-radius:5px;margin-top:4px;background:rgba(168,85,247,.25)"></span><span><b style="color:#a855f7">Test-Path .agents\skills\fastapi</b>：验证技能目录在不在，返回 True 说明装好了。</span></div>
</div>
</div>

详细排障见参考文档：[FastAPI 技能安装与排障（Windows）](https://code-chenxi.github.io/agent-starter/docs/learning/reference/windows-fastapi-setup/02-fastapi-skills-install-troubleshoot-windows.html)。

## 官方教程

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/first-steps/)。

最简单的 FastAPI 文件可能像下面这样：

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "Hello World"}
```

<div class="code-annot" style="margin:0 0 18px;text-align:center">
<div style="font-family:'JetBrains Mono',Consolas,monospace;font-size:13.5px;line-height:2.1;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:12px;padding:14px 18px;overflow-x:auto;white-space:nowrap;display:inline-block;text-align:left;max-width:100%">
from fastapi import <span style="border:2.5px dashed #3b82f6;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(59,130,246,.16);color:#3b82f6">FastAPI</span><br>
<br>
<span style="border:2.5px dashed #22c55e;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(34,197,94,.16);color:#22c55e">app = FastAPI()</span><br>
<br>
<br>
<span style="border:2.5px dashed #a855f7;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(168,85,247,.16);color:#a855f7">@app.get("/")</span><br>
<span style="border:2.5px dashed #f97316;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(249,115,22,.16);color:#f97316">async def root</span>():<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #ec4899;border-radius:7px;padding:2px 6px;font-weight:700;background:rgba(236,72,153,.16);color:#ec4899">return {"message": "Hello World"}</span>
</div>
<div style="margin-top:12px;display:grid;gap:8px;line-height:1.6;text-align:left">
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #3b82f6;border-radius:5px;margin-top:4px;background:rgba(59,130,246,.25)"></span><span><b style="color:#3b82f6">from fastapi import FastAPI</b>：从 fastapi 包导入 FastAPI 类，后面创建应用要用它。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #22c55e;border-radius:5px;margin-top:4px;background:rgba(34,197,94,.25)"></span><span><b style="color:#22c55e">app = FastAPI()</b>：创建应用实例，所有路由都挂在它上面，启动命令找的也是这个变量。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #a855f7;border-radius:5px;margin-top:4px;background:rgba(168,85,247,.25)"></span><span><b style="color:#a855f7">@app.get("/")</b>：路径操作装饰器：把下面的函数注册成 GET / 接口，约等于 Spring 的 @GetMapping。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #f97316;border-radius:5px;margin-top:4px;background:rgba(249,115,22,.25)"></span><span><b style="color:#f97316">async def root</b>：路径操作函数，请求进来时执行它；函数名随便起，不决定路径。</span></div>
<div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ec4899;border-radius:5px;margin-top:4px;background:rgba(236,72,153,.25)"></span><span><b style="color:#ec4899">return dict</b>：返回的 dict 自动转成 JSON 响应，不用自己序列化。</span></div>
</div>
<div>图：新建 main.py，写官方最小示例</div>
</div>

<div class="project-tree" style="margin:0 0 8px;text-align:center">
<div style="display:inline-block;text-align:left;max-width:100%;width:560px;background:var(--front-card-bg);border:1px solid var(--front-border);border-radius:14px;overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.08)">
<div style="display:flex;align-items:center;gap:8px;padding:10px 14px;background:var(--front-soft-bg);border-bottom:1px solid var(--front-border)">
<span style="width:12px;height:12px;border-radius:50%;background:#ef4444"></span><span style="width:12px;height:12px;border-radius:50%;background:#f59e0b"></span><span style="width:12px;height:12px;border-radius:50%;background:#22c55e"></span>
<span style="margin-left:6px;font-family:'JetBrains Mono',Consolas,monospace;font-size:13.5px;font-weight:700;color:var(--front-text-title)">awesome-project/</span>
<span style="margin-left:auto;font-size:12px;color:var(--front-text-muted)">项目根目录</span>
</div>
<div style="padding:12px 16px;font-family:'JetBrains Mono',Consolas,monospace;font-size:13.5px;line-height:1.7;overflow-x:auto">
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">├─ </span><span style="flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:18px;padding:0 4px;border-radius:5px;background:rgba(59,130,246,.18);color:#3b82f6;font-size:10px;font-weight:700;letter-spacing:.02em">Py</span><span style="font-weight:500;color:var(--front-text-title)">main.py</span><span style="margin-left:auto;flex:none;font-size:12px;color:#22c55e;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">你写的</span></div>
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">├─ </span><span style="flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:18px;padding:0 4px;border-radius:5px;background:rgba(168,85,247,.18);color:#a855f7;font-size:10px;font-weight:700;letter-spacing:.02em">TOML</span><span style="font-weight:500;color:var(--front-text-title)">pyproject.toml</span><span style="margin-left:auto;flex:none;font-size:12px;color:#a855f7;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">你维护</span></div>
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">├─ </span><span style="flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:18px;padding:0 4px;border-radius:5px;background:rgba(249,115,22,.18);color:#f97316;font-size:10px;font-weight:700;letter-spacing:.02em">LOCK</span><span style="font-weight:500;color:var(--front-text-title)">uv.lock</span><span style="margin-left:auto;flex:none;font-size:12px;color:#f97316;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">uv 生成</span></div>
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">├─ </span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" style="flex:none"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="rgba(245,158,11,.18)"/></svg><span style="font-weight:700;color:var(--front-text-title)">.venv/</span><span style="margin-left:auto;flex:none;font-size:12px;color:#f59e0b;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">虚拟环境</span></div>
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">│&nbsp;&nbsp;&nbsp;├─ </span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" style="flex:none"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="rgba(245,158,11,.18)"/></svg><span style="font-weight:500;color:var(--front-text-title)">Lib/site-packages/</span><span style="margin-left:auto;flex:none;font-size:12px;color:var(--front-text-muted);background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">依赖装这里</span></div>
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">│&nbsp;&nbsp;&nbsp;└─ </span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" style="flex:none"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" fill="rgba(245,158,11,.18)"/></svg><span style="font-weight:500;color:var(--front-text-title)">Scripts/</span><span style="margin-left:auto;flex:none;font-size:12px;color:var(--front-text-muted);background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">可执行文件</span></div>
<div style="display:flex;align-items:center;gap:8px;padding:3px 0"><span style="color:var(--front-text-muted);white-space:pre">└─ </span><span style="flex:none;display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:18px;padding:0 4px;border-radius:5px;background:rgba(236,72,153,.18);color:#ec4899;font-size:10px;font-weight:700;letter-spacing:.02em">VER</span><span style="font-weight:500;color:var(--front-text-title)">.python-version</span><span style="margin-left:auto;flex:none;font-size:12px;color:#f97316;background:var(--front-soft-bg);border:1px solid var(--front-border);border-radius:999px;padding:1px 9px">uv 生成</span></div>
</div>
</div>
<div style="margin-top:8px;text-align:center;font-size:13px;color:var(--front-text-muted)">图：uv 项目目录结构</div>
</div>


官方本节结构：

- 查看
- 交互式 API 文档
- 可选的 API 文档
- OpenAPI
- 在 `pyproject.toml` 中配置应用 `entrypoint`
- 带路径或使用 `--entrypoint` CLI 选项的 `fastapi dev`
- 部署你的应用（可选）
- 分步概括
- 步骤 1：导入 `FastAPI`
- 步骤 2：创建一个 `FastAPI`「实例」
- 步骤 3：创建一个*路径操作*
- 步骤 4：定义**路径操作函数**
- 步骤 5：返回内容
- 步骤 6：部署
- 总结

## 代码标注图

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI<br>
<br><br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">app = FastAPI(title=&quot;Mock Agent&quot;)</span><br>
<br><br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/health&quot;)</span><br>
def <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">health</span>() -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;return <span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.18);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">{&quot;status&quot;: &quot;ok&quot;}</span><br>
<br><br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.post(&quot;/echo&quot;)</span><br>
def echo() -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {"echo": True}
</div>

## 项目对照（agent-starter）

- app.py 里 `app = FastAPI(title="Mock Agent")` 加 `/health`、`/agent` 两个装饰器，就是这一节的全部骨架。
- 以后拆 APIRouter（阶段1 第42节）时，装饰器从 @app 变成 @router，原理不变。
- 函数名 health/agent 不影响路由，只影响 /docs 里的 operationId 和日志可读性，起名要有意义。

## 动手任务

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答

1. `uv run fastapi dev main.py` 做了什么？为什么开发时用它？
   <details><summary>看答案</summary>
   它在项目环境里启动 FastAPI 开发服务器（默认 http://127.0.0.1:8000），改代码会自动重启；浏览器打开 `/` 看返回、`/docs` 看交互式文档、`/redoc` 看备选文档。
   </details>
2. 路径操作函数返回 dict 后谁负责转 JSON？
   <details><summary>看答案</summary>
   FastAPI/Starlette 自动序列化并设置 application/json，不用手写。
   </details>
3. GET 和 POST 同一路径能共存吗？
   <details><summary>看答案</summary>
   能，各写一个函数分别用 @app.get / @app.post 装饰即可。
   </details>

## 总结

- **骨架三件事**：`app = FastAPI()` 建实例、装饰器绑路径+方法、return 自动转 JSON。
- **路径只看装饰器字符串**，函数名不决定路径；同一路径不同方法可共存。
- **流水线定位问题**：404 匹配环节、422 校验环节、500 函数内部。
