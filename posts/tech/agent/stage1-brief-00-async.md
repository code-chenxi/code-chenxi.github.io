---
title: "异步入门 async/await ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 1
slug: stage1-brief-00-async
summary: "官方链接：https://fastapi.tiangolo.com/async/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 00-async</a> · 官方：<a href="https://fastapi.tiangolo.com/async/">https://fastapi.tiangolo.com/async/</a></small>

FastAPI 路径操作可以写普通 `def`，也可以写 `async def`。选哪种不看潮流，看函数体里等待的是什么：等网络/数据库用 async，跑阻塞代码用 def。

## 本节目标

- 能解释协程为什么调用了却不执行
- 能说清 def 路径操作在线程池、async def 在事件循环
- 能在 async 接口里正确并发两个调用并处理失败
- 看到阻塞调用能判断该改 def、换异步库还是 run_in_threadpool

## 核心要点速览

- **`async def` 定义协程函数**：调用它只得到协程对象，必须 `await`（或交给事件循环）才会真正执行。
- **`await` 只能出现在 `async def` 里**，且只能 await 协程、Task、Future 这类可等待对象，`await 123` 直接报错。
- **async 的收益是等待时让出执行权**：等 LLM 接口返回的几秒里，事件循环能去处理别的请求，而不是整进程干等。
- **普通 `def` 路径操作会被 FastAPI 放进线程池执行**，所以里面写阻塞的同步代码不会卡住事件循环。
- **最危险的写法是在 `async def` 里调阻塞函数**，如 `time.sleep()`、同步 `requests.get()`、同步文件大读写——它会霸占事件循环，所有请求一起卡。
- **并发多个异步调用用 `asyncio.gather()`**：同时等多个工具/接口，总耗时约等于最慢的那个，而不是逐个相加。
- **判断口诀**：要 `await` 别的库就 `async def`；只有同步阻塞调用就 `def`；两者都不沾（纯计算小逻辑）随便，`def` 更简单。
- **CPU 密集计算 async 帮不上忙**：事件循环是单线程协作式，算得久照样堵；这类活要放线程池/进程池或后台任务。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/async/)。

有关路径操作函数的 `async def` 语法以及异步代码、并发和并行的一些背景知识。

**TL;DR:**

如果你正在使用第三方库，它们会告诉你使用 `await` 关键字来调用它们，就像这样：

官方本节结构：

- 赶时间吗？
- 技术细节
- 异步代码
- 并发与汉堡
- 并发汉堡
- 并行汉堡
- 汉堡结论
- 并发比并行好吗？
- 并发 + 并行: Web + 机器学习
- `async` 和 `await`
- 更多技术细节
- 编写自己的异步代码
- 其他形式的异步代码
- 协程
- 结论
- 非常技术性的细节
- 路径操作函数
- 依赖
- 子依赖
- 其他工具函数

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">async def</span> fake_llm(name: str, delay: float) -&gt; str:<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">await asyncio.sleep(delay)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return f"{name} done"<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/parallel&quot;)</span><br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">async def</span> parallel():<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #db2777;background:rgba(219,39,119,.16);color:#db2777;border-radius:7px;padding:2px 6px;font-weight:700">a, b</span> = <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">await</span> <span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.18);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">asyncio.gather(fake_llm(&quot;A&quot;, 0.2), fake_llm(&quot;B&quot;, 0.1))</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {"results": [a, b]}
</div>

## 项目对照（agent-starter）（增补）

- agent-starter 现在的 `/agent` 是普通 `def`，因为 mock_llm 和工具都是同步函数，这样写没问题。
- 第 2 周接真实 LLM 时，httpx 异步客户端的调用要 `await`，那时 `/agent` 必须改成 `async def`。
- 若某个工具是同步阻塞的（如本地计算器还好、同步读大文件不好），在 async 接口里要用 `run_in_threadpool` 包一层，别直接调。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. `async def` 函数直接调用会立即执行函数体吗？
   <details><summary>看答案</summary>
   不会，只返回协程对象；不 await 就永远不跑，还会报 never awaited 警告。
   </details>
2. 在 `async def` 接口里写 `time.sleep(5)` 会怎样？
   <details><summary>看答案</summary>
   阻塞事件循环 5 秒，期间所有请求（包括 /health）都无响应；应改 `await asyncio.sleep(5)` 或把接口改普通 def。
   </details>
3. 接口里只有同步的数据库驱动调用，该用 def 还是 async def？
   <details><summary>看答案</summary>
   用普通 def，FastAPI 会把它放线程池，不堵事件循环。
   </details>

## 总结

- **async 解决「等」，不解决「算」**：等待时让出事件循环，CPU 计算照样堵。
- **口诀**：要 await 别的库就 `async def`；只有同步阻塞调用就 `def`；同步库混进 async 用 `run_in_threadpool`。
- **并发用 gather**：同时等，总耗时约等于最慢的那个；失败处理看 `return_exceptions`。
