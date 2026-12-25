---
title: "Cookie 参数"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 13
slug: stage1-13-cookie-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/cookie-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 13-cookie-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/cookie-params/">https://fastapi.tiangolo.com/tutorial/cookie-params/</a></small>

## 本节目标

- 会用 `Cookie()` 声明可选 Cookie 参数
- 知道不声明 `Cookie` 会被当作查询参数
- 知道浏览器处理 Cookie 的特殊方式会影响 `/docs` 调试
- 知道 Cookie 值不可信、需服务端查证

<details>
<summary>核心要点速览</summary>

- **`Cookie()` 标注参数来源是 Cookie**：`session_id: Annotated[str | None, Cookie()] = None`，不写 Cookie() 会被当查询参数。
- **Cookie 参数通常设可选**：浏览器可能没带，默认 None 后在函数里判断，没登录就走匿名或 401。
- **必填 Cookie 缺失返回 422**，但认证场景更推荐自己判断后抛 401，语义更准。
- **校验规则同构**：Cookie(min_length=...)、pattern 等与 Query 一致，Annotated 模式不变。
- **写 Cookie 不在这一节**：响应里 Set-Cookie 用 Response.set_cookie（进阶第7节），本节只读。
- **Cookie 适合会话标识、偏好设置**；API 令牌更常见放 Authorization 头（安全章节），别混用。

</details>

定义 `Cookie` 参数与定义 `Query` 和 `Path` 参数一样。

## 导入 `Cookie`

首先，导入 `Cookie`：

```python
from typing import Annotated

from fastapi import Cookie, FastAPI

app = FastAPI()

@app.get("/items/")
async def read_items(ads_id: Annotated[str | None, Cookie()] = None):
    return {"ads_id": ads_id}
```

## 声明 `Cookie` 参数

声明 `Cookie` 参数的方式与声明 `Query` 和 `Path` 参数相同。

你可以定义默认值，以及所有额外的验证或注解参数：

```python
from typing import Annotated

from fastapi import Cookie, FastAPI

app = FastAPI()

@app.get("/items/")
async def read_items(ads_id: Annotated[str | None, Cookie()] = None):
    return {"ads_id": ads_id}
```

> **技术细节**
>
> `Cookie` 、`Path` 、`Query` 是**兄弟类**，都继承自共用的 `Param` 类。
>
> 注意，从 `fastapi` 导入的 `Query`、`Path`、`Cookie` 等对象，实际上是返回特殊类的函数。

> **注意**
>
> 必须使用 `Cookie` 声明 cookie 参数，否则该参数会被解释为查询参数。

> **注意**
>
> 请注意，由于**浏览器会以特殊方式并在幕后处理 cookies**，它们**不会**轻易允许**JavaScript**访问它们。
>
> 如果你前往位于 `/docs` 的**API 文档界面**，你可以看到你的*路径操作*中有关 cookies 的**文档**。
>
> 但即使你**填写了数据**并点击 "Execute"，由于文档界面依赖于**JavaScript**工作，cookies 也不会被发送，你会看到一个**错误**消息，好像你没有填写任何值一样。

## 小结

使用 `Cookie` 声明 cookie 参数的方式与 `Query` 和 `Path` 相同。

## 总结

- **`Cookie()` 标注参数来源是 Cookie**：`session_id: Annotated[str | None, Cookie()] = None`，不写 Cookie() 会被当查询参数。
- **Cookie 参数通常设可选**：浏览器可能没带，默认 None 后在函数里判断，没登录就走匿名或 401。
- **必填 Cookie 缺失返回 422**，但认证场景更推荐自己判断后抛 401，语义更准。

- [ ] 能用 Cookie() 读可选 Cookie
- [ ] 知道 Cookie 不可信需服务端查证
- [ ] 知道写 Cookie 在进阶主题
