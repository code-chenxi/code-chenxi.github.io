---
title: "响应状态码⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 21
slug: stage1-detail-19-response-status-code
summary: "能为创建、受理、删除、查询四类操作选对成功状态码。会在装饰器声明状态码，也会用注入 Response 动态改码。理解状态码是契约而非装饰，能落到 agent-starter 的接口设计。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 19-response-status-code</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/response-status-code/">https://fastapi.tiangolo.com/tutorial/response-status-code/</a></small>

## 本节目标

- 能为创建、受理、删除、查询四类操作选对成功状态码。
- 会在装饰器声明状态码，也会用注入 `Response` 动态改码。
- 理解状态码是契约而非装饰，能落到 agent-starter 的接口设计。

<details>
<summary>核心要点速览</summary>

- 默认成功码是 200，但语义不对时要改：**新建资源 201 Created** 是最常见的修正。
- **202 Accepted**：请求已受理但还没处理完，长任务、异步 Agent 执行适合它，客户端之后再查结果。
- **204 No Content**：成功且没有返回体，典型是 DELETE；此时函数不要再 return 内容。
- 写法：`@app.post("/tasks/", status_code=status.HTTP_201_CREATED)`，**用 `status` 常量不用裸数字**，可读且防打错。
- 也可以直接写整数 `status_code=201`，但团队代码里常量更清楚，IDE 还能补全。
- 状态码声明同时进 OpenAPI 文档，调用方看文档就知道成功时回什么码。
- 需要按情况动态改码时，注入 `Response` 参数改 `response.status_code`，同时仍可 `return` 数据。
- 错误码别用这招硬凑：找不到资源抛 `HTTPException(404)`（24 节），校验失败框架自动 422。
- 2xx 是成功、4xx 是调用方错、5xx 是服务端错；**把业务失败伪装成 200 + `{"ok": false}` 会让监控和重试逻辑全部失效**。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/response-status-code/)。增补内容单独标注，不与官方混排。

与指定响应模型的方式相同，在以下任意*路径操作*中，可以使用 `status_code` 参数声明用于响应的 HTTP 状态码：

- `@app.get()`
- `@app.post()`
- `@app.put()`
- `@app.delete()`
- 等。

```python
from fastapi import FastAPI

app = FastAPI()

@app.post("/items/", status_code=201)
async def create_item(name: str):
    return {"name": name}
```

> **注意**
>
> 注意，`status_code` 是（`get`、`post` 等）**装饰器**方法中的参数。与之前的参数和请求体不同，不是*路径操作函数*的参数。

`status_code` 参数接收表示 HTTP 状态码的数字。

> **注意**
>
> `status_code` 还能接收 `IntEnum` 类型，比如 Python 的 [`http.HTTPStatus`](https://docs.python.org/3/library/http.html#http.HTTPStatus)。

它可以：

- 在响应中返回状态码
- 在 OpenAPI schema（以及用户界面）中将其记录为该状态码：

![官方示意图](/post-images/fastapi-official/19-response-status-code-image01.png)

> **注意**
>
> 某些响应状态码表示响应没有响应体（参阅下一节）。
>
> FastAPI 可以进行识别，并生成表明无响应体的 OpenAPI 文档。

### 关于 HTTP 状态码

> **注意**
>
> 如果已经了解 HTTP 状态码，请跳到下一节。

在 HTTP 协议中，发送 3 位数的数字状态码是响应的一部分。

这些状态码都具有便于识别的关联名称，但是重要的还是数字。

简言之：

- `100 - 199` 用于返回“信息”。这类状态码很少直接使用。具有这些状态码的响应不能包含响应体
- **`200 - 299`** 用于表示“成功”。这些状态码是最常用的
  - `200` 是默认状态码，表示一切“OK”
  - `201` 表示“已创建”，通常在数据库中创建新记录后使用
  - `204` 是一种特殊的例子，表示“无内容”。该响应在没有为客户端返回内容时使用，因此，该响应不能包含响应体
- **`300 - 399`** 用于“重定向”。具有这些状态码的响应不一定包含响应体，但 `304`“未修改”是个例外，该响应不得包含响应体
- **`400 - 499`** 用于表示“客户端错误”。这些可能是第二常用的类型
  - `404`，用于“未找到”响应
  - 对于来自客户端的一般错误，可以只使用 `400`
- `500 - 599` 用于表示服务器端错误。几乎永远不会直接使用这些状态码。应用代码或服务器出现问题时，会自动返回这些状态码

> **提示**
>
> 想了解每个状态码的更多信息以及适用场景，请参阅 [MDN 的 HTTP 状态码文档](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)。

### 状态码名称快捷方式

再看下之前的例子：

```python
from fastapi import FastAPI

app = FastAPI()

@app.post("/items/", status_code=201)
async def create_item(name: str):
    return {"name": name}
```

`201` 表示“已创建”的状态码。

但我们没有必要记住所有代码的含义。

可以使用 `fastapi.status` 中的快捷变量。

```python
from fastapi import FastAPI, status

app = FastAPI()

@app.post("/items/", status_code=status.HTTP_201_CREATED)
async def create_item(name: str):
    return {"name": name}
```

这只是一种快捷方式，具有相同的数字代码，但它可以使用编辑器的自动补全功能：

![官方示意图](/post-images/fastapi-official/19-response-status-code-image02.png)

> **技术细节**
>
> 也可以使用 `from starlette import status`。
>
> 为了让开发者更方便，**FastAPI** 提供了与 `starlette.status` 完全相同的 `fastapi.status`。但它直接来自于 Starlette。

### 更改默认状态码

稍后在[高级用户指南](https://fastapi.tiangolo.com/zh/advanced/response-change-status-code/)中，你将看到如何返回与此处声明的默认状态码不同的状态码。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import status<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.post(&quot;/tasks/&quot;</span>, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">status_code=status.HTTP_201_CREATED</span>)<br>
def create_task(task: TaskIn):<br>
&nbsp;&nbsp;&nbsp;&nbsp;...<br>
<br>
@app.delete(&quot;/tasks/{task_id}&quot;, <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">status_code=status.HTTP_204_NO_CONTENT</span>)<br>
def delete_task(task_id: int):<br>
&nbsp;&nbsp;&nbsp;&nbsp;...
</div>

## 项目对照（agent-starter）（增补）

当前 `app.py` 只有 `/health` 与 `/agent`，成功一律 200、失败抛 422。按本节规划后续接口：

- `POST /agent` 同步执行保持 200；若改成「提交任务、异步执行」，应回 **202 + task_id**，另设 `GET /tasks/{id}` 查状态与结果——这正是 Agent 产品常见的形态。
- 将来「创建会话」「保存待办」回 **201** 并带新对象；「删除会话」回 **204** 无体。
- 失败分界要想清：模型输出结构不合法、未知工具属于调用/模型侧问题，现用 422 合理；工具内部未预料的崩溃应是 **500** 并记录日志，不要一律压成 422 把服务端 bug 藏起来。
- 前端与测试按码断言：示例里每个接口都断言了状态码，这应成为项目测试的习惯（49-testing 已学）。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/response-status-code/

## 总结

- 默认成功码是 200，但语义不对时要改：**新建资源 201 Created** 是最常见的修正。
- **202 Accepted**：请求已受理但还没处理完，长任务、异步 Agent 执行适合它，客户端之后再查结果。
- **204 No Content**：成功且没有返回体，典型是 DELETE。

- [ ] 能说清 200/201/202/204 各自的适用场景并各举一例。
- [ ] 能写出装饰器声明与注入 Response 两种改码方式，并说清何时用哪种。
- [ ] 能指出 agent-starter 哪个未来接口该用 202、哪个该用 201/204。
- [ ] 运行示例，确认 201/202/404/204 四处断言通过。
