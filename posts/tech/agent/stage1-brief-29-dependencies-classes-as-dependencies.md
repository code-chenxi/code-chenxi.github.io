---
title: "类作为依赖"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 31
slug: stage1-brief-29-dependencies-classes-as-dependencies
summary: "类也能作依赖：__init__ 参数即依赖参数、注入的是实例；可调用类实例还能带配置与状态，适合分页对象、限流器这类东西。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 29-dependencies-classes-as-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-classes-as-dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies-classes-as-dependencies/</a></small>

**类也能作依赖：`__init__` 参数即依赖参数、注入的是实例；可调用类实例还能带配置与状态**，适合分页对象、限流器这类东西。

## 本节目标

- 会用类本身作依赖，把一组参数打包成有类型提示的对象。
- 会用可调用类实例作带配置、带状态的依赖。
- 理解实例状态的作用域与多进程部署的限制。

## 核心要点速览

- 方式一类本身作依赖：`page: Annotated[Pagination, Depends(Pagination)]`，框架用查询参数构造实例注入。
- 简写 `Annotated[Pagination, Depends()]` 省略类名，框架按类型推断，签名更干净。
- `__init__` 里照样写 `Query(0, ge=0)` 等校验，失败 422，文档自动带上参数。
- 实例字段访问有类型提示：`page.skip/page.limit`，比上一节返回 dict 更稳、好重构。
- 方式二可调用实例：`limiter = RateLimiter(max_calls=2)` 后 `Depends(limiter)`，构造时带配置、`__call__` 处理每请求。
- 实例跨请求保持状态：限流计数就是靠它；但**状态在单进程内存里**，多 worker 部署时每进程一份，正式限流要用共享存储。
- 固定配置查询同理：`FixedContentQuery("open-sesame")` 把期望值在构造时定死，`__call__` 只收请求参数。
- 选型：参数打包成对象用方式一；带配置/状态的行为用方式二；无状态纯逻辑用普通函数依赖即可。
- 类比 Spring：方式一像请求作用域 Bean，方式二像带配置的单例组件。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/dependencies/classes-as-dependencies/)。

在深入探究 **依赖注入** 系统之前，让我们升级之前的例子。

在前面的例子中, 我们从依赖项 ("可依赖对象") 中返回了一个 `dict`:

from fastapi import Depends, FastAPI

官方本节结构：

- 来自前一个例子的`dict`
- 什么构成了依赖项
- 类作为依赖项
- 使用它
- 类型注解 vs `Depends`
- 快捷方式

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class Pagination:</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;def __init__(self, skip: int = Query(0, ge=0),<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;limit: int = Query(5, ge=1, le=50)):<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.skip = skip<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.limit = limit<br>
<br>
@app.get(&quot;/items/&quot;)<br>
def list_items(<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">page: Annotated[Pagination, Depends()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;skip&quot;: page.skip, &quot;limit&quot;: page.limit}<br>
<br>
class RateLimiter:<br>
&nbsp;&nbsp;&nbsp;&nbsp;def __init__(self, max_calls: int):<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.max_calls = max_calls<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.calls = 0<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">def __call__(self, request: Request):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;self.calls += 1<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;if self.calls &gt; self.max_calls:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(status_code=429, detail=&quot;rate limit exceeded&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;return self.calls
</div>

## 项目对照（agent-starter）（增补）

- 分页参数升级为 `Pagination` 类，会话/工具/历史列表共用，字段访问有提示。
- Agent 接口限流可用可调用类做演示版；正式版计数要放 Redis 等共享存储并按用户维度。
- 模型配置、工具注册表这类带配置的对象，适合构造时注入配置、调用时处理请求。
- 注意状态类依赖的测试隔离：计数跨用例残留，测试里要重置或新建实例。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-classes-as-dependencies/ 下一节 30 讲子依赖与结果缓存。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 类作依赖时注入的是什么，参数从哪来？
2. 可调用实例依赖比普通函数多什么能力？
3. 内存限流器在多 worker 部署时有什么问题？

<details><summary>答案</summary>

1. 注入类实例，`__init__` 参数按 Query/Header 等规则从请求解析。
2. 构造时带配置、实例保持跨请求状态，`__call__` 处理每请求。
3. 每进程一份计数，总限额被放大且不准确，正式版要用共享存储。

</details>

## 总结

- 方式一类本身作依赖：`page: Annotated[Pagination, Depends(Pagination)]`，框架用查询参数构造实例注入。
- 简写 `Annotated[Pagination, Depends()]` 省略类名，框架按类型推断，签名更干净。
- `__init__` 里照样写 `Query(0, ge=0)` 等校验，失败 422，文档自动带上参数。
