---
title: "第一步：创建应用与第一个接口 ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 3
slug: stage1-detail-01-first-steps
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/first-steps/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 01-first-steps</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/first-steps/">https://fastapi.tiangolo.com/tutorial/first-steps/</a></small>

最小 FastAPI 应用就三件事：建 `FastAPI()` 实例、用装饰器把函数绑到路径+方法、返回能转 JSON 的值。剩下全是往这骨架上加参数与校验。

## 前置准备（Windows）

先在自己的 Windows 电脑上把环境装好、把官方最小示例跑起来，再看后面的讲解。顺序按官方教程来。

**第 1 步：确认 Python 已装。** 打开 PowerShell，运行：

```powershell
python --version
```

能看到版本号（3.8 以上）就行。看不到就先去 python.org 装 Python，安装时勾选 Add python.exe to PATH。

**第 2 步：建虚拟环境并激活。** 在放代码的文件夹里运行：

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

激活成功后命令行前面会出现 `(.venv)`。如果 PowerShell 报脚本被禁用，先运行一次 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` 再激活。

**第 3 步：安装 FastAPI。**

```powershell
pip install "fastapi[standard]"
```

`[standard]` 是官方推荐装法，带上 `fastapi` 命令行等常用依赖。

**第 4 步：写官方最小示例 `main.py`。**

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}
```

**第 5 步：启动开发服务器。**

```powershell
fastapi dev main.py
```

看到 Uvicorn running on http://127.0.0.1:8000 就是起来了。改代码会自动重启，停服务器按 Ctrl+C。

**第 6 步：浏览器验证。**

- 打开 http://127.0.0.1:8000 ，看到 `{"Hello":"World"}`
- 打开 http://127.0.0.1:8000/items/5?q=somequery ，看到 `{"item_id":5,"q":"somequery"}`
- 打开 http://127.0.0.1:8000/docs ，这是自动生成的交互式 API 文档（Swagger UI），就是下面官方示意图里的样子；http://127.0.0.1:8000/redoc 是备选文档

三个地址都对，前置就完成了。后面每一节的代码都在这个环境里改 `main.py` 继续跑。

## 本节目标

- 能独立写出最小应用并用 TestClient 调通
- 能解释 uvicorn app:app 的含义
- 知道返回值自动转 JSON 的规则
- 能按状态码判断问题出在匹配/校验/函数哪一环

## 核心要点速览

- **`app = FastAPI()` 是应用实例**，所有路由都挂在它上面；uvicorn 启动时找的就是这个变量（`uvicorn app:app` 前一个是模块、后一个是变量名）。
- **`@app.get("/health")` 是路径操作装饰器**：get/post/put/delete 对应 HTTP 方法，括号里是路径；被装饰的函数叫路径操作函数。
- **返回 dict/list/str/int 都会自动转 JSON**，不用自己 json.dumps，也不用设 Content-Type。
- **装饰器在导入时就完成注册**：函数定义处执行 `@app.get(...)` 即把路由登记进 app，请求来了按路径+方法匹配。
- **同一路径不同方法可以各写一个函数**，如 GET /items 查、POST /items 建，互不干扰。
- **启动命令 `uvicorn app:app --reload`**：--reload 改代码自动重启，只适合开发；本仓库示例用 TestClient，不起真服务器。
- **和 Spring 对照**：`@app.get` ≈ `@GetMapping`，返回 dict ≈ 返回对象被 Jackson 序列化，uvicorn ≈ 内嵌 Tomcat。

## 分段学

### 应用实例与路由注册

`FastAPI()` 构造时可传 title、version、description，这些只影响文档展示，不影响路由行为。

装饰器执行顺序就是注册顺序：请求匹配时按注册顺序找第一个路径+方法都对上的（这点在路径参数一节会咬人，固定路径要写在参数路径前面）。

函数本身还是普通函数，可以直接调用做单元测试；装饰器返回的仍是原函数，不像某些框架会包一层。

### 返回值如何变成响应

返回 dict/list → JSON 对象/数组；返回 str → JSON 字符串（带引号）；返回 Pydantic 模型 → 按字段转 JSON。

默认状态码 200；POST 建资源想返回 201 要在装饰器写 `status_code=201`（第19节）。

返回 None 会得到 `null`；想返回纯文本/HTML 要用专门的 Response 类（进阶主题），默认一律 JSON。

```python
@app.get('/ping')
def ping():
    return {'pong': True}   # 响应体: {"pong": true}
```

### 运行方式：uvicorn 与 TestClient

开发运行：`uvicorn app:app --reload`，默认 127.0.0.1:8000；加 `--port 8080` 换端口。

学习与测试用 TestClient：进程内直接调应用，不占端口、不起服务器，示例文件全用它自测。

TestClient 基于 httpx，`client.get('/health')` 返回的响应对象有 status_code、json()、headers，和真请求一致。

### 第一个接口的完整心智模型

请求进来 → Starlette 按路径+方法匹配路由 → FastAPI 解析参数并校验 → 调用你的函数 → 返回值序列化为 JSON 响应。

这一节函数没参数，所以跳过解析校验；后面每一节都是在「解析参数」或「序列化响应」环节加规则。

记住这条流水线，后面遇到 422（校验环节）、404（匹配环节）、500（函数内部）就能定位是哪一环出的问题。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from fastapi import FastAPI

app = FastAPI(title="Mock Agent")

@app.get("/health")
def health() -> dict:
    return {"status": "ok"}

@app.post("/echo")
def echo() -> dict:
    return {"echo": True}
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">app = FastAPI(...)</b>：应用实例，所有路由挂它上面。uvicorn 启动找的就是这个变量。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">@app.get / @app.post</b>：路径操作装饰器，约等于 @GetMapping / @PostMapping。导入时就完成注册。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">health</b>：函数名随便起，不决定路径。路径只看装饰器里的字符串。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ea580c;background:rgba(234,88,12,.18);border-radius:5px;margin-top:2px"></span><span><b style="color:#ea580c">return dict</b>：自动转 JSON，不用自己 dumps，约等于 Spring 返回对象被 Jackson 序列化。</span></div></div>
</div>

### 常见坑

- uvicorn 命令里模块名/变量名写错，报 Could not import module。
- 以为函数名决定路径——路径只由装饰器字符串决定。
- 返回了不可 JSON 化的对象（如 set、自定义类实例）导致 500。
- --reload 用在生产或以为改了代码没重启是框架问题。

### 官方示意图

![交互式 API 文档（Swagger UI，/docs）](/post-images/fastapi-official/01-first-steps-index-01-swagger-ui-simple.png)

<small>图：交互式 API 文档（Swagger UI，/docs）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/first-steps/](https://fastapi.tiangolo.com/tutorial/first-steps/)</small>

![备选 API 文档（ReDoc，/redoc）](/post-images/fastapi-official/01-first-steps-index-02-redoc-simple.png)

<small>图：备选 API 文档（ReDoc，/redoc）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/first-steps/](https://fastapi.tiangolo.com/tutorial/first-steps/)</small>

## 项目对照（agent-starter）

- app.py 里 `app = FastAPI(title="Mock Agent")` 加 `/health`、`/agent` 两个装饰器，就是这一节的全部骨架。
- 以后拆 APIRouter（阶段1 第42节）时，装饰器从 @app 变成 @router，原理不变。
- 函数名 health/agent 不影响路由，只影响 /docs 里的 operationId 和日志可读性，起名要有意义。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 一问一答

1. `uvicorn app:app` 两个 app 分别指什么？
   <details><summary>看答案</summary>
   第一个是模块名（app.py），第二个是模块里的 FastAPI 实例变量名。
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

- [ ] 能独立写出最小应用并用 TestClient 调通
- [ ] 能解释 uvicorn app:app 的含义
- [ ] 知道返回值自动转 JSON 的规则
- [ ] 能按状态码判断问题出在匹配/校验/函数哪一环
