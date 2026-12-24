---
title: "yield 依赖⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 35
slug: stage1-brief-33-dependencies-dependencies-with-yield
summary: "yield 依赖把「获取资源 → 注入接口 → 释放资源」写成一个函数：yield 前获取、yield 值注入、yield 后在响应发出后释放，异常时也保证释放。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 33-dependencies-dependencies-with-yield</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-with-yield/">https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-with-yield/</a></small>

**yield 依赖把「获取资源 → 注入接口 → 释放资源」写成一个函数：yield 前获取、yield 值注入、yield 后在响应发出后释放**，异常时也保证释放。

## 本节目标

- 会用 yield 依赖管理连接、会话、文件等需释放的资源。
- 理解获取/注入/释放的时机与异常路径保证。
- 会写事务型依赖（成功提交、失败回滚）。

## 核心要点速览

- 结构：`db = get_conn(); try: yield db; finally: db.close()`，与 `with` 上下文管理器同一思想。
- 时机：yield 前在接口执行前跑，yield 后在**响应发出之后**跑，接口里拿到的资源在整个处理期间有效。
- **finally 保证释放**：接口正常返回、抛 HTTPException、抛未预料异常，释放代码都执行，连接不会泄漏。
- 事务型依赖：`try: yield; except: rollback; else: commit; finally: close`，成功提交、失败回滚一处写清。
- 只能 yield 一次：依赖函数里出现第二个 yield 是错误，框架按上下文管理器协议处理。
- 异步版用 `async def` + yield，获取/释放里可 await，如异步数据库会话。
- 子依赖链中每层可各自 yield，释放顺序与获取相反（内层先释放），像栈一样。
- 释放阶段抛错要小心：响应已发出，此时异常只能记录日志，改不了已返回的结果。
- 类比 Spring：像 `@Transactional` 的环绕通知，或请求作用域 Bean 的销毁回调。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/dependencies/dependencies-with-yield/)。

FastAPI 支持那些在完成后执行一些额外步骤的依赖项。

为此，使用 `yield` 而不是 `return`，并把这些额外步骤（代码）写在后面。

例如，你可以用这种方式创建一个数据库会话，并在完成后将其关闭。

官方本节结构：

- 使用 `yield` 的数据库依赖项
- 生命周期依赖项
- 同时使用 `yield` 和 `try` 的依赖项
- 使用 `yield` 的子依赖项
- 同时使用 `yield` 和 `HTTPException` 的依赖项
- 同时使用 `yield` 和 `except` 的依赖项
- 在带有 `yield` 和 `except` 的依赖中务必 `raise`
- 使用 `yield` 的依赖项的执行
- 提前退出与 `scope`
- 子依赖的 `scope`
- 包含 `yield`、`HTTPException`、`except` 和后台任务的依赖项
- 上下文管理器
- 什么是“上下文管理器”
- 将装饰后的函数用作依赖项
- 在带有 `yield` 的依赖中使用上下文管理器

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
def get_db():<br>
&nbsp;&nbsp;&nbsp;&nbsp;db = FakeDB()<br>
&nbsp;&nbsp;&nbsp;&nbsp;try:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">yield db</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">finally:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;db.close()</span><br>
<br>
@app.get(&quot;/items/{name}&quot;)<br>
def get_item(name: str, db: Annotated[FakeDB, Depends(get_db)]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return db.query(name)<br>
<br>
def get_tx():<br>
&nbsp;&nbsp;&nbsp;&nbsp;try:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;yield {&quot;tx&quot;: True}<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">except Exception:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;rollback(); raise</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;else:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;commit()<br>
&nbsp;&nbsp;&nbsp;&nbsp;finally:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;close()
</div>

## 项目对照（agent-starter）（增补）

- 将来数据库会话、模型客户端连接、文件句柄都用 yield 依赖管理，一请求一获取一释放。
- Agent 执行的事务边界：工具写操作成功才提交会话记录，失败回滚，避免半截状态。
- 示例用事件列表验证顺序：opened → handler → closed，异常路径同样 closed，可搬进项目测试。
- 与 41 节 SQL 数据库衔接：那里的 `get_db` 正是本节形态，先学机制再接真库。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-with-yield/，下一节 34 安全总览。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. yield 后的代码在什么时候执行？
2. 接口抛异常时资源还释放吗，靠什么保证？
3. 事务依赖成功与失败分别走哪条分支？

<details><summary>答案</summary>

1. 响应发出之后，接口处理完成才执行释放。
2. 释放，靠 try/finally 包住 yield。
3. 成功走 else 提交，异常走 except 回滚，finally 都关连接。

</details>

## 总结

- 结构：`db = get_conn(); try: yield db; finally: db.close()`，与 `with` 上下文管理器同一思想。
- 时机：yield 前在接口执行前跑，yield 后在**响应发出之后**跑，接口里拿到的资源在整个处理期间有效。
- **finally 保证释放**：接口正常返回、抛 HTTPException、抛未预料异常，释放代码都执行，连接不会泄漏。
