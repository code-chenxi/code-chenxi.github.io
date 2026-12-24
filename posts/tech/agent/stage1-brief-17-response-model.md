---
title: "响应模型 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 19
slug: stage1-brief-17-response-model
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/response-model/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 17-response-model</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/response-model/">https://fastapi.tiangolo.com/tutorial/response-model/</a></small>

响应模型决定「出去什么」：声明返回结构，FastAPI 按它过滤、校验、生成文档。内部对象多带密码字段也不会泄露，前提是响应模型里没写它。

## 本节目标

- 能声明响应模型并验证过滤效果
- 知道响应校验失败是 500 的原因
- 能区分请求/响应模型并用 list/Union 响应

## 核心要点速览

- **两种声明方式**：装饰器 `response_model=UserOut`，或函数返回注解 `-> UserOut`；新版推荐返回注解，编辑器也能检查。
- **过滤是核心价值**：函数返回含 password 的 dict/对象，响应模型没声明 password 就不会出现在 JSON 里，防敏感字段泄露。
- **响应也会被校验**：返回数据不符合响应模型（如缺字段、类型错）会 500 而不是把坏数据发出去——这是保护调用方。
- **`response_model_exclude_unset=True`** 只输出显式赋值的字段，适合 PATCH 后返回部分对象；另有 exclude_defaults、exclude_none。
- **列表响应用 `list[UserOut]`**；多形态响应用 Union（如 `Cat | Dog`），按字段匹配对应模型。
- **请求模型与响应模型要分开**：入参含密码、出参不含，是两个模型，不要共用一个图省事。
- **响应模型进 OpenAPI**：调用方在 /docs 就能看到准确返回结构，不用猜字段。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/response-model/)。

你可以通过为*路径操作函数*的**返回类型**添加注解来声明用于响应的类型。

和为输入数据在函数**参数**里做类型注解的方式相同，你可以使用 Pydantic 模型、`list`、`dict`、以及整数、布尔值等标量类型。

app = FastAPI()

官方本节结构：

- `response_model` 参数
- `response_model` 的优先级
- 返回与输入相同的数据
- 添加输出模型
- `response_model` 还是返回类型
- 返回类型与数据过滤
- 类型注解与工具链
- FastAPI 的数据过滤
- 在文档中查看
- 其他返回类型注解
- 直接返回 Response
- 注解 Response 的子类
- 无效的返回类型注解
- 禁用响应模型
- 响应模型的编码参数
- 使用 `response_model_exclude_unset` 参数
- `response_model_include` 和 `response_model_exclude`
- 总结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from pydantic import BaseModel<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class UserIn(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;name: str<br>
&nbsp;&nbsp;&nbsp;&nbsp;password: str<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">class UserOut(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;name: str<br>
<br>
@app.post(&quot;/users&quot;, <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">response_model=UserOut</span>)<br>
def create_user(user: UserIn):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return user  # password 被响应模型过滤掉
</div>

## 项目对照（agent-starter）（增补）

- /agent 的响应应声明 AgentResponse 模型（tool/args/result），内部调试字段不会误发给调用方。
- 以后用户体系里密码、API Key 只进请求模型，响应模型绝不声明，这是防泄露的硬规矩。
- health 接口也可声明响应模型，让监控方有稳定契约。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 返回对象含 password 但响应模型没声明，会泄露吗？
   <details><summary>看答案</summary>
   不会，响应按模型过滤，未声明字段不输出。
   </details>
2. 响应数据不符合响应模型会怎样？
   <details><summary>看答案</summary>
   500 错误，坏数据不会发给调用方。
   </details>
3. 请求与响应为什么分两个模型？
   <details><summary>看答案</summary>
   入参含敏感/可写字段，出参只含可公开字段，职责与安全边界不同。
   </details>

## 总结

- **两种声明方式**：装饰器 `response_model=UserOut`，或函数返回注解 `-> UserOut`。
- **过滤是核心价值**：函数返回含 password 的 dict/对象，响应模型没声明 password 就不会出现在 JSON 里，防敏感字段泄露。
- **响应也会被校验**：返回数据不符合响应模型（如缺字段、类型错）会 500 而不是把坏数据发出去——这是保护调用方。
