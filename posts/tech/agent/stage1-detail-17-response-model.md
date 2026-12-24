---
title: "响应模型 ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 19
slug: stage1-detail-17-response-model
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

## 分段学

### 声明方式与过滤机制

`response_model=` 写在装饰器里，或用返回类型注解；两者同时写时以 response_model 为准（一般只写一种，推荐返回注解）。

过滤发生在序列化阶段：FastAPI 把返回值按响应模型重新校验组装，只保留声明字段。

返回 dict、模型对象、ORM 对象都可以，只要字段对得上；ORM 对象需模型配置 from_attributes=True 才能读属性。

```python
@app.post('/users')
def create_user(user: UserIn) -> UserOut:
    return user  # 返回注解即响应模型
```

### exclude 系列选项

exclude_unset：只输出创建对象时显式赋值的字段，PATCH 场景返回「改了什么」。

exclude_none：值为 None 的字段不输出，响应更干净；exclude_defaults：等于默认值的字段不输出。

这些选项写在装饰器：`@app.get(..., response_model_exclude_none=True)`，按接口需要选，别全局乱开导致调用方字段时有时无。

### 列表与 Union 响应

`-> list[CallOut]` 表示返回数组，每元素按 CallOut 过滤校验。

Union 响应 `-> Cat | Dog`：FastAPI 按顺序尝试匹配模型，字段能对上哪个用哪个，适合多形态结果（如 Agent 的工具结果与闲聊回复两种形态）。

Union 模型字段重叠时匹配可能不如预期，判别字段（Literal 类型字段）能让匹配更可靠。

```python
@app.get('/calls')
def list_calls() -> list[CallOut]: ...
# 每条记录都按 CallOut 过滤
```

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from pydantic import BaseModel

class UserIn(BaseModel):
    name: str
    password: str

class UserOut(BaseModel):
    name: str

@app.post("/users", response_model=UserOut)
def create_user(user: UserIn):
    return user  # password 被响应模型过滤掉
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">UserIn 入参模型</b>：入参含密码字段，只进不出。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">UserOut 出参模型</b>：出参只声明允许暴露的字段，白名单过滤。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">response_model=UserOut</b>：装饰器声明响应模型，返回对象多余字段被过滤掉。</span></div></div>
</div>

### 常见坑

- 请求响应共用模型，密码字段被带出去。
- 以为响应模型只生成文档——它真过滤真校验。
- exclude 选项乱开，调用方字段时有时无。
- 返回 ORM 对象没开 from_attributes 导致 500。

### 官方示意图

![输入/输出模型各自的 JSON Schema](/post-images/fastapi-official/17-response-model-image01.png)

<small>图：输入/输出模型各自的 JSON Schema。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/response-model/](https://fastapi.tiangolo.com/tutorial/response-model/)</small>

![两个模型在交互式文档中的使用](/post-images/fastapi-official/17-response-model-image02.png)

<small>图：两个模型在交互式文档中的使用。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/response-model/](https://fastapi.tiangolo.com/tutorial/response-model/)</small>

## 项目对照（agent-starter）

- /agent 的响应应声明 AgentResponse 模型（tool/args/result），内部调试字段不会误发给调用方。
- 以后用户体系里密码、API Key 只进请求模型，响应模型绝不声明，这是防泄露的硬规矩。
- health 接口也可声明响应模型，让监控方有稳定契约。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 一问一答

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

- [ ] 能声明响应模型并验证过滤效果
- [ ] 知道响应校验失败是 500 的原因
- [ ] 能区分请求/响应模型并用 list/Union 响应
