---
title: "后台任务：响应先走，杂活随后"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 47
slug: stage1-brief-45-background-tasks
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

### 看图学示例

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

### 看图学示例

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

## 项目对照（agent-starter）

agent-starter 里适合后台化的：调用日志落盘、用量统计汇总、会话标题自动生成（调一次小模型总结首句）。
这些都不该拖慢 `/agent` 响应；但回复本身的落库（41 节）是关键数据，要同步写或确保可靠，别随手后台化。

## 一问一答

1. 后台任务何时执行？
2. 为什么扣款不能放 BackgroundTasks？
3. 多个任务执行顺序？

<details><summary>答案</summary>

1. 响应发出之后，在同一进程内。
2. 进程重启任务丢失且无重试，可靠性不够。
3. 按 add_task 登记顺序依次执行。

</details>

## 总结

- **注入 BackgroundTasks 参数**：路由参数声明 `background_tasks: BackgroundTasks`，FastAPI 自动注入收集器，不用自己构造。
- **add_task 登记任务**：`background_tasks.add_task(函数, 参数...)`，可登记多个，按登记顺序依次执行。
- **响应后才执行**：客户端先收到响应，任务随后跑。
