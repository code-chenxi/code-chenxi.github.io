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

## 核心要点速览

- 默认成功码是 200，但语义不对时要改：**新建资源 201 Created** 是最常见的修正。
- **202 Accepted**：请求已受理但还没处理完，长任务、异步 Agent 执行适合它，客户端之后再查结果。
- **204 No Content**：成功且没有返回体，典型是 DELETE；此时函数不要再 return 内容。
- 写法：`@app.post("/tasks/", status_code=status.HTTP_201_CREATED)`，**用 `status` 常量不用裸数字**，可读且防打错。
- 也可以直接写整数 `status_code=201`，但团队代码里常量更清楚，IDE 还能补全。
- 状态码声明同时进 OpenAPI 文档，调用方看文档就知道成功时回什么码。
- 需要按情况动态改码时，注入 `Response` 参数改 `response.status_code`，同时仍可 `return` 数据。
- 错误码别用这招硬凑：找不到资源抛 `HTTPException(404)`（24 节），校验失败框架自动 422。
- 2xx 是成功、4xx 是调用方错、5xx 是服务端错；**把业务失败伪装成 200 + `{"ok": false}` 会让监控和重试逻辑全部失效**。

## 分段学

### 为什么默认 200 不够

FastAPI 接口默认成功回 200 OK。查询接口回 200 没问题，但「创建了一条新资源」和「查到了已有资源」是两种结果，HTTP 为此准备了不同状态码。
**状态码是给程序看的信号**：前端框架、监控告警、重试策略、网关日志都按码分发；把所有结果都塞进 200 再靠解析 JSON 里的 `ok` 字段判断，等于把这套基础设施全部绕开。
类比 Spring：`@ResponseStatus` 声明的正是这件事，FastAPI 把它做成装饰器参数。

### 三个最常用的成功码

```python
from fastapi import status

@app.post("/tasks/", status_code=status.HTTP_201_CREATED)
def create_task(task: TaskIn) -> TaskOut:
    ...

@app.post("/tasks/{task_id}/run", status_code=status.HTTP_202_ACCEPTED)
def run_task(task_id: int):
    return {"task_id": task_id, "state": "queued"}

@app.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int):
    _tasks.pop(task_id, None)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
```

- **201 Created**：新建资源成功，响应体通常是新建对象（含服务端生成的 id）。
- **202 Accepted**：已受理、未完成。响应体给任务 id 或状态，客户端之后轮询或等回调。Agent 长任务、导出报表、发邮件都属此类。
- **204 No Content**：成功且无返回体，DELETE 的标准答案。函数不要 return 数据，示例显式返回空 `Response` 并断言 `r.text == ""`。
- 其余 2xx 按需：200 查询/更新成功，206 部分内容（断点续传）等，教程阶段先掌握这四个。

写法上**优先 `status.HTTP_201_CREATED` 常量**：裸数字 201 容易和 210 之类打错且无语义，常量名自带说明，IDE 可补全。

### 声明位置与文档联动

`status_code=` 写在路径操作装饰器里，与 `response_model=` 并列：

```python
@app.post("/tasks/", response_model=TaskOut, status_code=status.HTTP_201_CREATED)
```

它同时进入 OpenAPI 文档：调用方在 `/docs` 里就能看到成功码，不必试错。改码时只改这一处，文档自动同步。
注意它只声明**成功路径**的码；错误路径的码由 `HTTPException`（24 节）和校验失败的自动 422 决定，想在文档里声明错误码结构是进阶主题（additional responses）。

### 动态改码：注入 Response

有些接口的成功码取决于运行时情况，例如「查到了回 200，没查到想回 404 但仍带说明体」：

```python
@app.get("/tasks/{task_id}/peek")
def peek_task(task_id: int, response: Response):
    if task_id not in _tasks:
        response.status_code = status.HTTP_404_NOT_FOUND
        return {"detail": "task not found"}
    return _tasks[task_id].model_dump()
```

- 参数里声明 `response: Response`，FastAPI 注入一个可写的响应对象；改它的 `status_code`（或 headers）后照常 `return` 数据，框架把两者合并。
- 这种写法适合「改码/加头但保留自动序列化」的场景；若要完全接管响应体，直接 `return Response(...)` 或 `JSONResponse`（进阶主题）。
- 但**错误情况优先抛 `HTTPException`**：语义更清楚，还能被异常处理器统一加工（24 节）。注入 Response 改错误码是备选，不是首选，示例只是演示机制。

### 常见坑

- **204 还 return JSON**：内容会被丢弃或让客户端解析报错，删除接口就老老实实无体。
- **创建接口忘了改 201**：功能没坏，但契约不规范，调用方按文档对接时容易误判。
- **所有业务失败都 200 + `{"ok": false}`**：监控看不到错误率，HTTP 客户端的重试/熔断全部失效。
- **裸数字打错**：`status_code=210` 不会报错只会语义全错，用常量避免。
- **注入 Response 后又 return Response 对象混用**：二选一，要么改注入对象后 return 数据，要么直接 return 完整 Response。
- **把 401/403 混用**：401 是没认证（不知道你是谁），403 是已认证但没权限（34 节安全总览再分）。

### 看图学示例

```python
from fastapi import status

@app.post("/tasks/", status_code=status.HTTP_201_CREATED)
def create_task(task: TaskIn):
    ...

@app.delete("/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int):
    ...
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">201 Created</b>：POST 建资源成功用 201，别什么都 200；用 status 常量不写裸数字。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">204 No Content</b>：DELETE 成功无响应体用 204，返回内容会被忽略。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">@app.post(&quot;/tasks/&quot;)</b>：创建类接口配 201，状态码语义和操作对齐。</span></div></div>
</div>

### 官方示意图

![声明的状态码在 OpenAPI 文档界面中的展示](/post-images/fastapi-official/19-response-status-code-image01.png)

<small>图：声明的状态码在 OpenAPI 文档界面中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/response-status-code/](https://fastapi.tiangolo.com/tutorial/response-status-code/)</small>

![fastapi.status 常量的编辑器自动补全](/post-images/fastapi-official/19-response-status-code-image02.png)

<small>图：fastapi.status 常量的编辑器自动补全。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/response-status-code/](https://fastapi.tiangolo.com/tutorial/response-status-code/)</small>

## 项目对照（agent-starter）

当前 `app.py` 只有 `/health` 与 `/agent`，成功一律 200、失败抛 422。按本节规划后续接口：

- `POST /agent` 同步执行保持 200；若改成「提交任务、异步执行」，应回 **202 + task_id**，另设 `GET /tasks/{id}` 查状态与结果——这正是 Agent 产品常见的形态。
- 将来「创建会话」「保存待办」回 **201** 并带新对象；「删除会话」回 **204** 无体。
- 失败分界要想清：模型输出结构不合法、未知工具属于调用/模型侧问题，现用 422 合理；工具内部未预料的崩溃应是 **500** 并记录日志，不要一律压成 422 把服务端 bug 藏起来。
- 前端与测试按码断言：示例里每个接口都断言了状态码，这应成为项目测试的习惯（49-testing 已学）。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/response-status-code/

## 总结

- 默认成功码是 200，但语义不对时要改：**新建资源 201 Created** 是最常见的修正。
- **202 Accepted**：请求已受理但还没处理完，长任务、异步 Agent 执行适合它，客户端之后再查结果。
- **204 No Content**：成功且没有返回体，典型是 DELETE。

- [ ] 能说清 200/201/202/204 各自的适用场景并各举一例。
- [ ] 能写出装饰器声明与注入 Response 两种改码方式，并说清何时用哪种。
- [ ] 能指出 agent-starter 哪个未来接口该用 202、哪个该用 201/204。
- [ ] 运行示例，确认 201/202/404/204 四处断言通过。
