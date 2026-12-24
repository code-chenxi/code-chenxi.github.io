---
title: "后台任务：响应先走，杂活随后"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 47
slug: stage1-detail-45-background-tasks
summary: "发通知、写日志、清理临时文件这类事不该让用户等。BackgroundTasks 让响应先返回，任务在响应发出后于同一进程内执行。它适合轻量、丢了也不致命的活；关键业务和长任务要用真正的任务队列。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 45-background-tasks</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/background-tasks/">https://fastapi.tiangolo.com/tutorial/background-tasks/</a></small>

发通知、写日志、清理临时文件这类事不该让用户等。`BackgroundTasks` 让响应先返回，任务在**响应发出后**于同一进程内执行。 它适合轻量、丢了也不致命的活；关键业务和长任务要用真正的任务队列。

## 本节目标

- 能用 BackgroundTasks 登记后台任务
- 知道它适合轻量任务、重活要任务队列

## 核心要点速览

- **注入 BackgroundTasks 参数**：路由参数声明 `background_tasks: BackgroundTasks`，FastAPI 自动注入收集器，不用自己构造。
- **add_task 登记任务**：`background_tasks.add_task(函数, 参数...)`，可登记多个，按登记顺序依次执行。
- **响应后才执行**：客户端先收到响应，任务随后跑。接口耗时只算主逻辑，通知类耗时不进用户等待。
- **同步异步函数都行**：普通函数放线程池执行，async 函数直接 await；别在里面写阻塞事件循环的同步重活。
- **依赖里也能登记**：依赖函数同样可声明 BackgroundTasks 参数登记任务，路由和依赖登记的任务合并执行。
- **进程重启任务就丢**：任务只存在内存里，服务重启/崩溃未执行的直接消失。发邮件这类可容忍，扣款对账绝不能放这里。
- **重活上任务队列**：耗时分钟级、需重试、需跨机器分发的，用 Celery/ARQ 等队列 + 独立 worker，BackgroundTasks 只是进程内小工具。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/background-tasks/)。增补内容单独标注，不与官方混排。

你可以定义在返回响应后运行的后台任务。

这对需要在请求之后执行的操作很有用，但客户端不必在接收响应之前等待操作完成。

包括这些例子：

- 执行操作后发送的电子邮件通知：
  - 由于连接到电子邮件服务器并发送电子邮件往往很“慢”（几秒钟），你可以立即返回响应并在后台发送电子邮件通知。
- 处理数据：
  - 例如，假设你收到的文件必须经过一个缓慢的过程，你可以返回一个"Accepted"(HTTP 202)响应并在后台处理它。

### 使用 `BackgroundTasks`

首先导入 `BackgroundTasks` 并在 *路径操作函数* 中使用类型声明 `BackgroundTasks` 定义一个参数：

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def write_notification(email: str, message=""):
    with open("log.txt", mode="w") as email_file:
        content = f"notification for {email}: {message}"
        email_file.write(content)

@app.post("/send-notification/{email}")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_notification, email, message="some notification")
    return {"message": "Notification sent in the background"}
```

**FastAPI** 会创建一个 `BackgroundTasks` 类型的对象并作为该参数传入。

### 创建一个任务函数

创建要作为后台任务运行的函数。

它只是一个可以接收参数的标准函数。

它可以是 `async def` 或普通的 `def` 函数，**FastAPI** 知道如何正确处理。

在这种情况下，任务函数将写入一个文件（模拟发送电子邮件）。

由于写操作不使用 `async` 和 `await`，我们用普通的 `def` 定义函数：

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def write_notification(email: str, message=""):
    with open("log.txt", mode="w") as email_file:
        content = f"notification for {email}: {message}"
        email_file.write(content)

@app.post("/send-notification/{email}")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_notification, email, message="some notification")
    return {"message": "Notification sent in the background"}
```

### 添加后台任务

在你的 *路径操作函数* 里，用 `.add_task()` 方法将任务函数传到 *后台任务* 对象中：

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()

def write_notification(email: str, message=""):
    with open("log.txt", mode="w") as email_file:
        content = f"notification for {email}: {message}"
        email_file.write(content)

@app.post("/send-notification/{email}")
async def send_notification(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_notification, email, message="some notification")
    return {"message": "Notification sent in the background"}
```

`.add_task()` 接收以下参数：

- 在后台运行的任务函数(`write_notification`)。
- 应按顺序传递给任务函数的任意参数序列(`email`)。
- 应传递给任务函数的任意关键字参数(`message="some notification"`)。

### 依赖注入

使用 `BackgroundTasks` 也适用于依赖注入系统，你可以在多个级别声明 `BackgroundTasks` 类型的参数：在 *路径操作函数* 里，在依赖中(可依赖)，在子依赖中，等等。

**FastAPI** 知道在每种情况下该做什么以及如何复用同一对象，因此所有后台任务被合并在一起并且随后在后台运行：

```python
from typing import Annotated

from fastapi import BackgroundTasks, Depends, FastAPI

app = FastAPI()

def write_log(message: str):
    with open("log.txt", mode="a") as log:
        log.write(message)

def get_query(background_tasks: BackgroundTasks, q: str | None = None):
    if q:
        message = f"found query: {q}\n"
        background_tasks.add_task(write_log, message)
    return q

@app.post("/send-notification/{email}")
async def send_notification(
    email: str, background_tasks: BackgroundTasks, q: Annotated[str, Depends(get_query)]
):
    message = f"message to {email}\n"
    background_tasks.add_task(write_log, message)
    return {"message": "Message sent"}
```

该示例中，信息会在响应发出 *之后* 被写到 `log.txt` 文件。

如果请求中有查询，它将在后台任务中写入日志。

然后另一个在 *路径操作函数* 生成的后台任务会使用路径参数 `email` 写入一条信息。

### 技术细节

`BackgroundTasks` 类直接来自 [`starlette.background`](https://starlette.dev/background/)。

它被直接导入/包含到FastAPI以便你可以从 `fastapi` 导入，并避免意外从 `starlette.background` 导入备用的 `BackgroundTask` (后面没有 `s`)。

通过仅使用 `BackgroundTasks` (而不是 `BackgroundTask`)，使得能将它作为 *路径操作函数* 的参数 ，并让**FastAPI**为你处理其余部分, 就像直接使用 `Request` 对象。

在FastAPI中仍然可以单独使用 `BackgroundTask`，但你必须在代码中创建对象，并返回包含它的Starlette `Response`。

更多细节查看 [Starlette 后台任务的官方文档](https://starlette.dev/background/)。

### 告诫

如果你需要执行繁重的后台计算，并且不一定需要由同一进程运行（例如，你不需要共享内存、变量等），那么使用其他更大的工具（如 [Celery](https://docs.celeryq.dev)）可能更好。

它们往往需要更复杂的配置，即消息/作业队列管理器，如RabbitMQ或Redis，但它们允许你在多个进程中运行后台任务，甚至是在多个服务器中。

但是，如果你需要从同一个**FastAPI**应用程序访问变量和对象，或者你需要执行小型后台任务（如发送电子邮件通知），你只需使用 `BackgroundTasks` 即可。

### 回顾

导入并使用 `BackgroundTasks` 通过 *路径操作函数* 中的参数和依赖项来添加后台任务。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import BackgroundTasks, FastAPI<br>
<br>
app = FastAPI()<br>
sent: list[str] = []<br>
<br>
def write_notification(email: str, message: str) -&gt; None:<br>
&nbsp;&nbsp;&nbsp;&nbsp;sent.append(f&quot;{email}: {message}&quot;)   # 真实场景是发邮件/写文件<br>
<br>
@app.post(&quot;/notify/{email}&quot;)<br>
async def notify(email: str, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">background_tasks: BackgroundTasks</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">background_tasks.add_task(write_notification, email, &quot;任务完成&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;message&quot;: &quot;已受理，通知随后发送&quot;}</span>
</div>

## 项目对照（agent-starter）（增补）

agent-starter 后台化清单：调用日志与用量统计（丢一两条可接受）、会话标题生成（失败就用首句截断兜底）、临时文件清理。
同步保留的：用户消息与模型回复落库、额度扣减。等出现「批量评估跑一小时」这类需求时，再引入任务队列 + 状态查询接口，不用 BackgroundTasks 硬撑。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 判断能否后台化的标准是什么？
2. 任务抛异常客户端知道吗？
3. 依赖里能登记后台任务吗？

<details><summary>答案</summary>

1. 丢了是否影响用户或账目；会则同步或上队列。
2. 不知道，响应已发出，必须靠日志告警。
3. 能，声明 BackgroundTasks 参数即可。

</details>

## 总结

- **注入 BackgroundTasks 参数**：路由参数声明 `background_tasks: BackgroundTasks`，FastAPI 自动注入收集器，不用自己构造。
- **add_task 登记任务**：`background_tasks.add_task(函数, 参数...)`，可登记多个，按登记顺序依次执行。
- **响应后才执行**：客户端先收到响应，任务随后跑。
