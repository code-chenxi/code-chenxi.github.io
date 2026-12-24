---
title: "依赖注入入门⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 30
slug: stage1-brief-28-dependencies
summary: "依赖就是一个普通函数，框架在调用接口前先执行它、把返回值注入参数；公共参数、鉴权、配置都靠它复用。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 28-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies/</a></small>

**依赖就是一个普通函数，框架在调用接口前先执行它、把返回值注入参数**；公共参数、鉴权、配置都靠它复用。

## 本节目标

- 理解依赖的执行时机：接口函数之前，返回值注入参数。
- 会写公共参数依赖、鉴权依赖、异步依赖，并用别名复用。
- 能规划 agent-starter 哪些横切逻辑该做成依赖。

## 核心要点速览

- 声明：`commons: Annotated[dict, Depends(common_params)]`，框架先跑 `common_params`，返回值填进 `commons`。
- 依赖函数的参数与接口参数同规则：可声明 `Query/Header/Path`、请求体模型、甚至其他依赖（30 节子依赖）。
- **依赖里的校验照常生效**：分页 `limit=Query(5, le=50)` 传 999 直接 422，不进接口函数。
- 鉴权依赖抛 `HTTPException(401)` 时接口函数根本不执行——拦截发生在进入业务代码之前。
- 复用靠别名：`Commons = Annotated[dict, Depends(common_params)]`，多个接口共用同一套参数定义，只写一遍。
- 依赖可以是 `async def`，内部能 await 查库、调服务；同步依赖会被放进线程池执行，不阻塞事件循环。
- 依赖的返回值类型就是注入参数类型，写清注解 IDE 才有提示；返回 dict 是演示，正式项目返回模型或对象更稳。
- 同一请求内同一依赖默认只执行一次、结果复用（30 节细讲缓存语义）。
- 类比 Spring：`@Autowired`/构造注入是容器装配，FastAPI 依赖是按请求执行的函数链，更轻、更显式。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/dependencies/)。

**FastAPI** 提供了简单直观但功能强大的**依赖注入**系统。

它被设计得非常易用，能让任何开发者都能轻松把其他组件与 **FastAPI** 集成。

在编程中，**「依赖注入」**指的是，你的代码（本文中为*路径操作函数*）声明其运行所需并要使用的东西：“依赖”。

官方本节结构：

- 什么是「依赖注入」
- 第一步
- 创建依赖项，或“dependable”
- 导入 `Depends`
- 在“dependant”中声明依赖项
- 共享 `Annotated` 依赖项
- 要不要使用 `async`？
- 与 OpenAPI 集成
- 簡单用法
- **FastAPI** 插件
- **FastAPI** 兼容性
- 简单而强大
- 与 **OpenAPI** 集成

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">def common_params(q: str | None = None,</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;skip: int = Query(0, ge=0),<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;limit: int = Query(5, ge=1, le=50)) -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;q&quot;: q, &quot;skip&quot;: skip, &quot;limit&quot;: limit}<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">Commons = Annotated[dict, Depends(common_params)]</span><br>
<br>
@app.get(&quot;/items/&quot;)<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">def list_items(commons: Commons):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return ITEMS[commons[&quot;skip&quot;]: commons[&quot;skip&quot;] + commons[&quot;limit&quot;]]<br>
<br>
def verify_token(x_token: Annotated[str | None, Header()] = None):<br>
&nbsp;&nbsp;&nbsp;&nbsp;if x_token != &quot;secret-token&quot;:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(status_code=401, detail=&quot;invalid token&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;return x_token
</div>

## 项目对照（agent-starter）（增补）

- 将来每个接口都要的「当前用户、配额检查、模型配置」都做成依赖，接口函数只写业务。
- 工具清单、会话列表的分页参数抽成公共依赖，避免每处复制 skip/limit 定义。
- 鉴权依赖是安全章节的地基：先学会注入，35 节起把 verify_token 换成 OAuth2 正式实现。
- 测试时可覆盖依赖（阶段2 testing-dependencies），把真实鉴权/模型换成假实现，接口测试不依赖外部服务。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies/
下一节 29 讲类作为依赖，30 讲依赖套依赖。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 依赖函数抛 HTTPException 时，接口函数还会执行吗？
2. 依赖里的 Query 校验失败回什么？
3. 多个接口共用同一套分页参数，写法上怎么复用？

<details><summary>答案</summary>

1. 不会，请求在进入接口函数前就被拦截返回错误。
2. 422，与接口参数校验一致。
3. 定义依赖函数 + Annotated 别名，各接口参数引用别名即可。

</details>

## 总结

- 声明：`commons: Annotated[dict, Depends(common_params)]`，框架先跑 `common_params`，返回值填进 `commons`。
- 依赖函数的参数与接口参数同规则：可声明 `Query/Header/Path`、请求体模型、甚至其他依赖（30 节子依赖）。
- **依赖里的校验照常生效**：分页 `limit=Query(5, le=50)` 传 999 直接 422，不进接口函数。
