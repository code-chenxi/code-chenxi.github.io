---
title: "教程总览"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 2
slug: stage1-detail-00-tutorial
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/tutorial/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 00-tutorial</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/tutorial/">https://fastapi.tiangolo.com/tutorial/tutorial/</a></small>

这一节没有新语法，是官方教程的地图：告诉你教程按什么顺序展开、每节默认你已会什么、以及怎么用自带文档页边学边试。

## 本节目标

- 能说出 /docs、/redoc、/openapi.json 的区别
- 知道教程顺序与本清单编号的对应关系
- 知道 ⭐ 与非 ⭐ 的学法差异
- 遇到写法对不上时先查官网而非旧博客

## 核心要点速览

- **官方教程（tutorial）是主线，进阶（advanced）在其后**：先把 tutorial 51 节按序过完，再碰 advanced。
- **教程默认你会 Python 类型注解**：`def f(x: int) -> str` 这种写法贯穿全程，不熟先补阶段 0 的 0.2。
- **每个应用自带三件套文档**：`/docs`（Swagger UI，可在线试调）、`/redoc`（ReDoc，只读排版）、`/openapi.json`（机器可读的接口描述）。
- **文档不是手写的**：FastAPI 从你的类型注解、参数默认值、Field 描述自动生成 OpenAPI，所以注解写对，文档自动对。
- **教程代码片段可直接复制运行**：官方每节的代码都是完整可跑的最小应用，边看边改参数看 422 报错是最快的学法。
- **⭐ 标记是本项目筛过的必学项**：非 ⭐ 先理解概念、用到再深挖，不必每节都落代码进仓库。
- **查证以官网为准**：仓库里的离线副本只是备份，版本差异时以 fastapi.tiangolo.com 当前页面为准。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/)。增补内容单独标注，不与官方混排。

本教程将一步步向你展示如何使用 **FastAPI** 的绝大部分特性。

各个章节的内容循序渐进，但是又围绕着单独的主题，所以你可以直接跳转到某个章节以解决你的特定 API 需求。

本教程同样可以作为将来的参考手册，所以你可以随时回到本教程并查阅你需要的内容。

### 运行代码

所有代码片段都可以复制后直接使用（它们实际上是经过测试的 Python 文件）。

要运行任何示例，请将代码复制到 `main.py` 文件中，然后使用 `uv run` 启动 `fastapi dev`：

```console
$ <font color="#4E9A06">uv run fastapi</font> dev

  <span style="background-color:#009485"><font color="#D3D7CF"> FastAPI </font></span>  Starting development server 🚀

             Searching for package file structure from directories
             with <font color="#3465A4">__init__.py</font> files
             Importing from <font color="#75507B">/home/user/code/</font><font color="#AD7FA8">awesomeapp</font>

   <span style="background-color:#007166"><font color="#D3D7CF"> module </font></span>  🐍 main.py

     <span style="background-color:#007166"><font color="#D3D7CF"> code </font></span>  Importing the FastAPI app object from the module with
             the following code:

             <u style="text-decoration-style:solid">from </u><u style="text-decoration-style:solid"><b>main</b></u><u style="text-decoration-style:solid"> import </u><u style="text-decoration-style:solid"><b>app</b></u>

      <span style="background-color:#007166"><font color="#D3D7CF"> app </font></span>  Using import string: <font color="#3465A4">main:app</font>

   <span style="background-color:#007166"><font color="#D3D7CF"> server </font></span>  Server started at <font color="#729FCF"><u style="text-decoration-style:solid">http://127.0.0.1:8000</u></font>
   <span style="background-color:#007166"><font color="#D3D7CF"> server </font></span>  Documentation at <font color="#729FCF"><u style="text-decoration-style:solid">http://127.0.0.1:8000/docs</u></font>

      <span style="background-color:#007166"><font color="#D3D7CF"> tip </font></span>  Running in development mode, for production use:
             <b>fastapi run</b>

             Logs:

     <span style="background-color:#007166"><font color="#D3D7CF"> INFO </font></span>  Will watch for changes in these directories:
             <b>[</b><font color="#4E9A06">&apos;/home/user/code/awesomeapp&apos;</font><b>]</b>
     <span style="background-color:#007166"><font color="#D3D7CF"> INFO </font></span>  Uvicorn running on <font color="#729FCF"><u style="text-decoration-style:solid">http://127.0.0.1:8000</u></font> <b>(</b>Press CTRL+C
             to quit<b>)</b>
     <span style="background-color:#007166"><font color="#D3D7CF"> INFO </font></span>  Started reloader process <b>[</b><font color="#34E2E2"><b>383138</b></font><b>]</b> using WatchFiles
     <span style="background-color:#007166"><font color="#D3D7CF"> INFO </font></span>  Started server process <b>[</b><font color="#34E2E2"><b>383153</b></font><b>]</b>
     <span style="background-color:#007166"><font color="#D3D7CF"> INFO </font></span>  Waiting for application startup.
     <span style="background-color:#007166"><font color="#D3D7CF"> INFO </font></span>  Application startup complete.
```

**强烈建议**你在本地编写或复制代码，对其进行编辑并运行。

在编辑器中使用 FastAPI 会真正地展现出它的优势：只需要编写很少的代码，所有的类型检查，代码补全等等。

---

### 安装 FastAPI

第一步是设置你的项目并添加 FastAPI。

安装 [`uv`](https://docs.astral.sh/uv/getting-started/installation/)，然后创建一个项目并添加 FastAPI：

```console
$ uv init awesome-project --bare
$ cd awesome-project
$ uv add "fastapi[standard]"

---> 100%
```

`uv add` 会在 `.venv` 中创建项目的虚拟环境，将 FastAPI 添加到 `pyproject.toml`，并创建 `uv.lock`，以便稍后可以安装相同的包版本。

### AI Agent 技能

FastAPI 为 AI coding agent 提供了一个官方 skill。它随包一起提供，因此它的指导会与你项目中安装的 FastAPI 版本保持一致，并在你更新 FastAPI 时随之更新。

在你的项目中安装 FastAPI 后，你可以使用 [Library Skills](https://library-skills.io) 安装该 skill：

```text
uvx library-skills
```

> **注意**
>
> `uvx` 是 `uv tool run` 的别名。它会在一个临时、隔离的环境中运行 Library Skills，同时 Library Skills 会扫描你项目中安装的包。

该 skill 与 Codex、Claude Code、Cursor、GitHub Copilot、Gemini CLI、Pi、OpenCode 以及大多数其他 coding agent 兼容。对于 Claude Code，当被询问要将该 skill 安装到哪里时，选择 `.claude/skills`。

更多详情请参阅[使用 AI 开发](https://fastapi.tiangolo.com/zh/ai-development/)。

### 进阶用户指南

在本**教程-用户指南**之后，你可以阅读**进阶用户指南**。

**进阶用户指南**以本教程为基础，使用相同的概念，并教授一些额外的特性。

但是你应该先阅读**教程-用户指南**（即你现在正在阅读的内容）。

教程经过精心设计，使你可以仅通过**教程-用户指南**来开发一个完整的应用程序，然后根据你的需要，使用**进阶用户指南**中的一些其他概念，以不同的方式来扩展它。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">app = FastAPI(title=&quot;Mock Agent&quot;)</span><br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/health&quot;)</span><br>
def health() -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;status&quot;: &quot;ok&quot;}</span><br>
# 启动后浏览器开 /docs 就能看到并试调这个接口
</div>

## 项目对照（agent-starter）（增补）

- agent-starter 的 app.py 已经能开 /docs：AgentRequest 的字段、/agent 的请求体结构都是自动生成的。
- 学每一节时先在示例文件里试，再对照 app.py 看项目里对应写法在哪（如 Field 校验、HTTPException）。
- 以后给 /agent 加参数时，先想「/docs 里会长什么样」，注解和描述写清楚，前端/调用方就少猜。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. /docs、/redoc、/openapi.json 分别是什么？
   <details><summary>看答案</summary>
   /docs 是可交互试调的 Swagger UI；/redoc 是只读文档页；/openapi.json 是生成前两者的原始 OpenAPI 描述。
   </details>
2. 文档页里的参数类型是从哪来的？
   <details><summary>看答案</summary>
   从路径操作函数的类型注解和参数声明自动推导，不需要另外维护文档。
   </details>
3. 教程和进阶（advanced）的先后关系？
   <details><summary>看答案</summary>
   先 tutorial 主线，后 advanced；advanced 假设你已掌握 tutorial。
   </details>

## 总结

- **官方教程（tutorial）是主线，进阶（advanced）在其后**：先把 tutorial 51 节按序过完，再碰 advanced。
- **教程默认你会 Python 类型注解**：`def f(x: int) -> str` 这种写法贯穿全程，不熟先补阶段 0 的 0.2。
- **每个应用自带三件套文档**：`/docs`（Swagger UI，可在线试调）、`/redoc`（ReDoc，只读排版）、`/openapi.json`（机器可读的接口描述）。

- [ ] 能说出 /docs、/redoc、/openapi.json 的区别
- [ ] 知道教程顺序与本清单编号的对应关系
- [ ] 知道 ⭐ 与非 ⭐ 的学法差异
- [ ] 遇到写法对不上时先查官网而非旧博客
