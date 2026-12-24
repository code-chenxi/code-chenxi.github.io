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

发通知、写日志、清理临时文件这类事不该让用户等。`BackgroundTasks` 让响应先返回，任务在**响应发出后**于同一进程内执行。
它适合轻量、丢了也不致命的活；关键业务和长任务要用真正的任务队列。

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

## 分段学

### 代码骨架

先看骨架，再逐节拆解。

```python
from fastapi import BackgroundTasks, FastAPI

app = FastAPI()
sent: list[str] = []

def write_notification(email: str, message: str) -> None:
    sent.append(f"{email}: {message}")   # 真实场景是发邮件/写文件

@app.post("/notify/{email}")
async def notify(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_notification, email, "任务完成")
    return {"message": "已受理，通知随后发送"}
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">BackgroundTasks 参数</b>：声明这个参数，FastAPI 注入后台任务收集器。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">add_task(函数, 参数)</b>：登记函数和参数，响应发完后在后台执行，不阻塞客户端。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">先返回再执行</b>：客户端先拿到响应，慢活在后台慢慢做。</span></div></div>
</div>

### 基本用法：注入、登记、返回

```python
@app.post("/notify/{email}")
async def notify(email: str, background_tasks: BackgroundTasks):
    background_tasks.add_task(write_notification, email, "任务完成")
    return {"message": "已受理"}
```

`BackgroundTasks` 是特殊参数类型，FastAPI 识别后注入收集器，不会出现在请求参数和文档里。`add_task` 第一个参数是函数本身，后面是它的参数（也可传关键字参数）。响应返回后框架依次执行登记的任务。

### 依赖里登记任务

依赖函数声明 `background_tasks: BackgroundTasks` 同样能登记，例如审计依赖在校验通过后登记一条审计日志任务，路由无感知。多个来源登记的任务合并成一个列表顺序执行。注意依赖若在校验失败时抛异常，之前登记的任务不会执行——响应是错误时后台任务默认不跑，这通常正是想要的。

### 同步与异步任务函数

任务函数是普通 `def` 时在线程池跑，适合文件 IO、同步 SDK；是 `async def` 时直接 await，适合异步 HTTP 调用。混用没问题。切忌在 async 任务里调同步阻塞函数（如 `time.sleep`、同步 requests），会卡住整个事件循环，连带拖慢其他请求——那类活写成普通函数交给线程池。

### 可靠性边界

BackgroundTasks 没有持久化、没有重试、没有监控：进程重启丢任务，任务抛异常只进日志、客户端早已收到成功响应。所以它只适合「尽力而为」的活：日志、通知、缓存预热、统计。判断标准一句话：**这件事丢了，用户或账目会不会出问题？** 会，就同步做或上任务队列（Celery/ARQ + Redis），并设计幂等与重试。

### 与流式/长任务的区别

用户需要实时看到进度的，用流式（43/44 节）；任务要跑几分钟且用户之后来查结果的，用任务队列 + 任务状态接口（提交返回 task_id，轮询查状态）；只是响应后顺手做点小事，才是 BackgroundTasks。三者别混：拿后台任务跑长生成，用户既看不到进度也查不到结果。

### 示例验证点

示例把通知写进临时目录文件，验证：接口立即返回受理消息；请求完成后文件里已有通知内容（TestClient 会等后台任务跑完再返回，所以能断言）；登记两个任务时顺序正确。真实 uvicorn 下任务在响应后执行，时序与 TestClient 略有不同，理解这点别写依赖时序的断言到生产代码里。

### 传参注意事项：别传请求期对象

登记任务时传的参数在响应后才被使用，所以不要把请求期才有效的对象传进去：

- 数据库 Session：`get_db` 依赖在响应后就关闭了，后台任务拿着已关闭的 Session 必报错。任务里需要查库就自己新建 Session。
- Request 对象：响应发出后连接可能已断，读 body/头不可靠。需要的数据在路由里先取出来，以普通值（字符串、id）传给任务。
- 大对象引用：任务执行前对象若被别处改动，结果不可预测；传不可变的值或副本。

原则：**任务参数只传自包含的普通数据**，任务函数自己打开需要的资源、用完自己关。

### 常见坑

- 把关键落库/扣款放后台任务，进程重启数据丢失还无感知。
- async 任务里写同步阻塞调用，卡住事件循环。
- 以为任务失败客户端能知道——响应早已发出，失败只进日志，必须自己记日志告警。
- 拿 BackgroundTasks 跑分钟级长任务，占着进程资源且无进度可查。

## 项目对照（agent-starter）

agent-starter 后台化清单：调用日志与用量统计（丢一两条可接受）、会话标题生成（失败就用首句截断兜底）、临时文件清理。
同步保留的：用户消息与模型回复落库、额度扣减。等出现「批量评估跑一小时」这类需求时，再引入任务队列 + 状态查询接口，不用 BackgroundTasks 硬撑。

## 一问一答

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
