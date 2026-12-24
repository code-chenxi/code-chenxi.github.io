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

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/background-tasks/)。

你可以定义在返回响应后运行的后台任务。

这对需要在请求之后执行的操作很有用，但客户端不必在接收响应之前等待操作完成。

包括这些例子：

官方本节结构：

- 使用 `BackgroundTasks`
- 创建一个任务函数
- 添加后台任务
- 依赖注入
- 技术细节
- 告诫
- 回顾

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

agent-starter 里适合后台化的：调用日志落盘、用量统计汇总、会话标题自动生成（调一次小模型总结首句）。
这些都不该拖慢 `/agent` 响应；但回复本身的落库（41 节）是关键数据，要同步写或确保可靠，别随手后台化。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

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
