---
title: "类作为依赖"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 31
slug: stage1-detail-29-dependencies-classes-as-dependencies
summary: "会用类本身作依赖，把一组参数打包成有类型提示的对象。会用可调用类实例作带配置、带状态的依赖。理解实例状态的作用域与多进程部署的限制。上一节分页依赖返回 dict，字段访问靠字符串键，拼错不报错。换成类："
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 29-dependencies-classes-as-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-classes-as-dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies-classes-as-dependencies/</a></small>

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

## 分段学

### 方式一：类本身作依赖

上一节分页依赖返回 dict，字段访问靠字符串键，拼错不报错。换成类：

```python
class Pagination:
    def __init__(self, skip: int = Query(0, ge=0),
                 limit: int = Query(5, ge=1, le=50)):
        self.skip = skip
        self.limit = limit

@app.get("/items/")
def list_items(page: Annotated[Pagination, Depends(Pagination)]):
    return {"skip": page.skip, "limit": page.limit}
```

- 框架把 `__init__` 当依赖函数：参数按 Query/Header 等规则解析校验，构造实例注入接口。
- 简写 `Annotated[Pagination, Depends()]` 省略重复的类名，框架按注解类型推断，推荐写法。
- 校验与文档与函数依赖一致：limit 超限 422，参数出现在 OpenAPI 描述里。
- 类里可加方法（如计算 offset、生成分页元信息），参数与行为打包在一起，比 dict 强。
- 也可用 Pydantic 模型达到类似效果（07 查询参数模型）；类依赖的优势是能写任意构造逻辑与方法。

### 方式二：可调用实例作依赖

有些依赖需要预先配置，或要跨请求保持状态。这时构造一个带 `__call__` 的实例：

```python
class RateLimiter:
    def __init__(self, max_calls: int):
        self.max_calls = max_calls
        self.calls = 0

    def __call__(self, request: Request):
        self.calls += 1
        if self.calls > self.max_calls:
            raise HTTPException(status_code=429, detail="rate limit exceeded")
        return self.calls

limiter = RateLimiter(max_calls=2)

@app.get("/limited")
def limited(calls: Annotated[int, Depends(limiter)]):
    return {"calls": calls}
```

- `__init__` 收配置（max_calls），`__call__` 收每请求的参数（可声明 Query/Header/Request 等），返回值注入接口。
- 同一实例被所有请求共享，`self.calls` 跨请求累积——示例第 3 次调用被 429 拦下。
- 固定内容校验同理：`FixedContentQuery("open-sesame")` 构造时定死期望值，`__call__(q)` 只比对请求参数。不同接口可构造不同配置的实例复用同一类。
- 类比 Spring：方式一像请求作用域 Bean（每请求新建），方式二像带配置的单例组件（全局一份）。

### 状态作用域与部署限制

实例状态只活在当前进程内存里：

- 多 worker 部署时每进程一个实例，限流计数各算各的，总限额被放大数倍且分布不均。
- 进程重启计数清零；多机部署更谈不上共享。
- 正式限流/配额要把状态放 Redis、数据库等共享存储，并按用户/IP 维度计数；本节的内存版只适合演示与单机小工具。
- 测试隔离也要留意：计数跨用例残留会让用例互相影响，测试里重置状态或新建 app/实例。

### 选型速查

- 一组参数打包、要字段提示与方法：类本身作依赖（Pagination）。
- 带配置的行为、或需跨请求状态：可调用实例（RateLimiter、FixedContentQuery）。
- 无状态纯逻辑、简单校验：普通函数依赖（28 节）足够，别为用类而用类。
- 参数结构要进文档且字段多：也可考虑 Pydantic 参数模型（07/15/16/21 节同一思路）。

### 常见坑

- **把请求级数据存进共享实例**：并发请求互相覆盖；共享实例只存配置与计数这类全局状态，请求数据走 `__call__` 参数与返回值。
- **内存限流上生产多 worker**：限额失真，见第 3 节。
- **`__call__` 参数忘写校验**：与函数依赖同规则，该写的 Query/Header 约束照写。
- **类依赖与模型混淆**：类依赖的 `__init__` 参数进文档，Pydantic 模型字段也进；选一即可，别叠两层。

### 看图学示例

```python
class Pagination:
    def __init__(self, skip: int = Query(0, ge=0),
                 limit: int = Query(5, ge=1, le=50)):
        self.skip = skip
        self.limit = limit

@app.get("/items/")
def list_items(page: Annotated[Pagination, Depends()]):
    return {"skip": page.skip, "limit": page.limit}

class RateLimiter:
    def __init__(self, max_calls: int):
        self.max_calls = max_calls
        self.calls = 0
    def __call__(self, request: Request):
        self.calls += 1
        if self.calls > self.max_calls:
            raise HTTPException(status_code=429, detail="rate limit exceeded")
        return self.calls
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">class Pagination</b>：类当依赖：__init__ 参数就是依赖参数，实例注入接口。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Depends() 无参</b>：类型已写明是类，Depends() 不用再传，FastAPI 自动实例化。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">__call__ 可调用类</b>：带状态的依赖（如限流计数）用可调用实例，状态存在 self 上。</span></div></div>
</div>

## 项目对照（agent-starter）

- 分页升级为 `Pagination` 类，会话、工具、历史记录列表共用。
- Agent 接口演示版限流用可调用类；正式版计数迁共享存储并按用户计，超限回 429 带 Retry-After（24 节）。
- 工具注册表、模型客户端这类带配置对象，构造时注入配置、作为依赖提供给接口，测试时替换成假实现。
- 状态类依赖写测试时注意隔离：每个用例新建实例或重置计数。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-classes-as-dependencies/

## 总结

- 方式一类本身作依赖：`page: Annotated[Pagination, Depends(Pagination)]`，框架用查询参数构造实例注入。
- 简写 `Annotated[Pagination, Depends()]` 省略类名，框架按类型推断，签名更干净。
- `__init__` 里照样写 `Query(0, ge=0)` 等校验，失败 422，文档自动带上参数。

- [ ] 能写 Pagination 类依赖并用 Depends() 简写注入。
- [ ] 能写带配置的可调用实例依赖并解释状态如何跨请求保持。
- [ ] 能说清内存状态在多 worker 下的问题与正式方案。
- [ ] 运行示例，确认分页、限流 429、固定查询三处断言通过。
