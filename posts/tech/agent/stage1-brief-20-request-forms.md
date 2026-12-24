---
title: "表单请求"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 22
slug: stage1-brief-20-request-forms
summary: "表单是另一种请求体编码（application/x-www-form-urlencoded），字段用 Form() 声明，OAuth2 登录接口就是它。JSON 接口字段靠模型或裸参数推断；"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 20-request-forms</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-forms/">https://fastapi.tiangolo.com/tutorial/request-forms/</a></small>

**表单是另一种请求体编码（`application/x-www-form-urlencoded`），字段用 `Form()` 声明**，OAuth2 登录接口就是它。

## 本节目标

- 能说清表单编码与 JSON 编码的区别，以及各自适用场景。
- 会用 `Annotated[..., Form()]` 声明带校验的表单字段。
- 知道 python-multipart 的作用，客户端发送方式不会用错。

## 核心要点速览

- JSON 接口字段靠模型或裸参数推断；表单字段必须显式写 `Annotated[str, Form()]`，否则会被当查询参数。
- 表单编码长得像查询串：`username=ada&password=s3cret`，放在请求体里，Content-Type 是 `application/x-www-form-urlencoded`。
- **必须装 `python-multipart`** 才能解析表单与文件，没装时接口直接报错，这是新手最常见的坑。
- `Form()` 与 `Query()/Path()` 用法一致：`min_length`、`ge/le`、默认值、可选字段都能写，校验失败同样 422。
- 表单值全是字符串，`score: int` 会自动把 `"5"` 转成 `5`，转不了 422。
- 客户端发送方式：浏览器原生 `<form>`、curl 用 `-d`、TestClient/httpx 用 `data=`；**用 `json=` 发表单接口必然 422**。
- 什么时候用表单：OAuth2 密码模式登录（规范要求）、对接只支持表单的第三方、简单 HTML 页面提交。
- 什么时候不用：自家前后端 API 优先 JSON，结构化、嵌套、类型都更清楚；表单只适合扁平键值。
- 密码字段照样只进不出：响应、日志里都不回显，示例用断言验证了这一点。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/request-forms/)。

当你需要接收表单字段而不是 JSON 时，可以使用 `Form`。

从 `fastapi` 导入 `Form`：

from fastapi import FastAPI, Form

官方本节结构：

- 导入 `Form`
- 定义 `Form` 参数
- 布尔表单字段
- 关于 "表单字段"
- 小结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Form<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.post(&quot;/login&quot;)</span><br>
def login(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">username: Annotated[str, Form()]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;password: Annotated[str, Form()]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;username&quot;: username, &quot;token_type&quot;: &quot;bearer&quot;}</span>
</div>

## 项目对照（agent-starter）（增补）

- 现在 `/agent` 是 JSON 接口，保持不变；将来加登录时，`POST /login` 按 OAuth2 规范必须是表单，这节是前置。
- 若做一个无 JS 的极简调试页（原生 form 提交 prompt），后端就得收表单；正式前端仍走 JSON。
- 类比 Spring：`@ModelAttribute` 绑表单、`@RequestBody` 绑 JSON，FastAPI 的 `Form()` 对应前者。
- 表单字段多起来就该升级成表单模型（下一节 21），别在函数签名里堆十几个 `Form()`。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/request-forms/
下一节 21-request-form-models 把一堆 Form 字段收进一个模型。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 表单接口用 `json=` 发送会怎样，为什么？
2. 没装 python-multipart 时表单接口会怎样？
3. 自家 API 为什么优先 JSON 而不是表单？

<details><summary>答案</summary>

1. 422。Content-Type 对不上，框架按表单编码解析不到字段。
2. 解析直接失败报错，表单与文件上传都依赖它。
3. JSON 支持嵌套结构与明确类型，表单只有扁平字符串键值。

</details>

## 总结

- JSON 接口字段靠模型或裸参数推断。
- 表单编码长得像查询串：`username=ada&password=s3cret`，放在请求体里，Content-Type 是 `application/x-www-form-urlencoded`。
- **必须装 `python-multipart`**才能解析表单与文件，没装时接口直接报错，这是新手最常见的坑。
