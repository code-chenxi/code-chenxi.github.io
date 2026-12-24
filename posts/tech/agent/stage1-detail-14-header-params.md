---
title: "请求头参数"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 16
slug: stage1-detail-14-header-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/header-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 14-header-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/header-params/">https://fastapi.tiangolo.com/tutorial/header-params/</a></small>

读请求头用 `Header()`：API Key、User-Agent、追踪 ID 都在头里。注意连字符与下划线的自动转换规则。

## 本节目标

- 能用 Header() 读头并说清命名转换
- 知道重复头的 list 接收方式
- 知道头的适用场景与边界

## 核心要点速览

- **`Header()` 标注来源是请求头**：`user_agent: Annotated[str | None, Header()] = None` 读 User-Agent 头。
- **下划线自动转连字符**：参数名 user_agent 对应头名 User-Agent（大小写不敏感），这是 HTTP 头命名习惯的适配。
- **不想转换用 `convert_underscores=False`**：Header(convert_underscores=False) 后按参数名原样匹配（少用）。
- **重复头用 list[str]**：同一头出现多次（如 X-Token 传两遍）时标 list 接收全部值。
- **校验同构**：Header(min_length=...) 等规则与 Query 一致；必填头缺失 422。
- **认证头别手读**：Authorization 的标准处理在安全章节（OAuth2/API Key 依赖），手读易漏校验。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/header-params/)。增补内容单独标注，不与官方混排。

定义 `Header` 参数的方式与定义 `Query`、`Path`、`Cookie` 参数相同。

### 导入 `Header`

首先，导入 `Header`：

```python
from typing import Annotated

from fastapi import FastAPI, Header

app = FastAPI()

@app.get("/items/")
async def read_items(user_agent: Annotated[str | None, Header()] = None):
    return {"User-Agent": user_agent}
```

### 声明 `Header` 参数

然后，使用和 `Path`、`Query`、`Cookie` 一样的结构定义 header 参数。

第一个值是默认值，还可以传递所有验证参数或注释参数：

```python
from typing import Annotated

from fastapi import FastAPI, Header

app = FastAPI()

@app.get("/items/")
async def read_items(user_agent: Annotated[str | None, Header()] = None):
    return {"User-Agent": user_agent}
```

> **技术细节**
>
> `Header` 是 `Path`、`Query`、`Cookie` 的**兄弟类**，都继承自共用的 `Param` 类。
>
> 注意，从 `fastapi` 导入的 `Query`、`Path`、`Header` 等对象，实际上是返回特殊类的函数。

> **Note**
>
> 必须使用 `Header` 声明 header 参数，否则该参数会被解释为查询参数。

### 自动转换

`Header` 比 `Path`、`Query` 和 `Cookie` 提供了更多功能。

大部分标准请求头用**连字符**分隔，即**减号**（`-`）。

但是 `user-agent` 这样的变量在 Python 中是无效的。

因此，默认情况下，`Header` 把参数名中的字符由下划线（`_`）改为连字符（`-`）来提取并存档请求头 。

同时，HTTP 的请求头不区分大小写，可以使用 Python 标准样式（即 **snake_case**）进行声明。

因此，可以像在 Python 代码中一样使用 `user_agent` ，无需把首字母大写为 `User_Agent` 等形式。

如需禁用下划线自动转换为连字符，可以把 `Header` 的 `convert_underscores` 参数设置为 `False`：

```python
from typing import Annotated

from fastapi import FastAPI, Header

app = FastAPI()

@app.get("/items/")
async def read_items(
    strange_header: Annotated[str | None, Header(convert_underscores=False)] = None,
):
    return {"strange_header": strange_header}
```

> **Warning**
>
> 注意，使用 `convert_underscores = False` 要慎重，有些 HTTP 代理和服务器不支持使用带有下划线的请求头。

### 重复的请求头

有时，可能需要接收重复的请求头。即同一个请求头有多个值。

类型声明中可以使用 `list` 定义多个请求头。

使用 Python `list` 可以接收重复请求头所有的值。

例如，声明 `X-Token` 多次出现的请求头，可以写成这样：

```python
from typing import Annotated

from fastapi import FastAPI, Header

app = FastAPI()

@app.get("/items/")
async def read_items(x_token: Annotated[list[str] | None, Header()] = None):
    return {"X-Token values": x_token}
```

与*路径操作*通信时，以下面的方式发送两个 HTTP 请求头：

```text
X-Token: foo
X-Token: bar
```

响应结果是：

```json
{
    "X-Token values": [
        "bar",
        "foo"
    ]
}
```

### 小结

使用 `Header` 声明请求头的方式与 `Query`、`Path` 、`Cookie` 相同。

不用担心变量中的下划线，**FastAPI** 可以自动转换。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Header<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/whoami&quot;)</span><br>
def whoami(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">user_agent: Annotated[str | None, Header()] = None</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">x_request_id: Annotated[str | None, Header()] = None</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;user_agent&quot;: user_agent, &quot;x_request_id&quot;: x_request_id}
</div>

## 项目对照（agent-starter）（增补）

- 给 /agent 加 X-Request-Id 头做链路追踪，日志里带上它，排查问题能串起一次调用。
- 将来接 API Key 鉴权时，key 放 X-API-Key 头，用 Header 读或走安全依赖。
- 读 User-Agent 区分调用方是浏览器还是脚本，统计与限流策略可不同。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 参数 x_request_id 对应哪个头？
   <details><summary>看答案</summary>
   X-Request-Id，下划线自动转连字符、大小写不敏感。
   </details>
2. 同一头传多次怎么接收？
   <details><summary>看答案</summary>
   参数标 list[str] 并用 Header()。
   </details>
3. Authorization 头该手读吗？
   <details><summary>看答案</summary>
   不推荐，用安全章节的标准依赖处理。
   </details>

## 总结

- **`Header()` 标注来源是请求头**：`user_agent: Annotated[str | None, Header()] = None` 读 User-Agent 头。
- **下划线自动转连字符**：参数名 user_agent 对应头名 User-Agent（大小写不敏感），这是 HTTP 头命名习惯的适配。
- **不想转换用 `convert_underscores=False`**：Header(convert_underscores=False) 后按参数名原样匹配（少用）。

- [ ] 能用 Header() 读头并说清命名转换
- [ ] 知道重复头的 list 接收方式
- [ ] 知道头的适用场景与边界
