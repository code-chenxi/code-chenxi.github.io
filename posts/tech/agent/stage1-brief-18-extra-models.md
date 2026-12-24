---
title: "额外模型⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 20
slug: stage1-brief-18-extra-models
summary: "同一个资源按用途拆多个模型：入参收密码、出参不露密码、存库只存哈希，靠 response_model 做最后一道过滤。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 18-extra-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/extra-models/">https://fastapi.tiangolo.com/tutorial/extra-models/</a></small>

**同一个资源按用途拆多个模型：入参收密码、出参不露密码、存库只存哈希**，靠 `response_model` 做最后一道过滤。

## 本节目标

- 能说清为什么一个资源要拆入参、出参、存库三个模型。
- 会用继承组织模型族，会用 Union 表达二选一响应。
- 理解 `response_model` 的过滤是安全边界，并能落到 agent-starter。

## 核心要点速览

- **入参、出参、存库三模型分离**：`UserIn`（含 `password`）、`UserOut`（无密码）、`UserInDB`（含 `hashed_password`），不要一个模型走天下。
- **继承消重复**：公共字段放 `UserBase`，子类只加差异字段；改公共字段只改一处。
- **`response_model=UserOut` 会过滤**：函数就算返回了带 `hashed_password` 的对象，对外也只剩 `UserOut` 的字段，多余字段被丢弃、缺失字段按模型补默认值或报错。
- **明文密码只在入参出现一次**：立刻哈希后丢弃，日志、响应、数据库里都不该再有明文。
- **Union 响应**：`response_model=Union[Cat, Dog]` 表示二选一，FastAPI 按字段匹配选模型；带 `Literal` 判别字段（如 `pet_type`）时匹配最稳。
- **列表响应**：`response_model=list[UserOut]`，逐项过滤，写法与单对象一致。
- 返回字典或模型对象都可以，过滤逻辑相同；**过滤是安全边界，不是装饰**，别指望前端自己藏字段。
- `response_model` 同时决定 OpenAPI 文档里展示的响应结构，文档与实际返回不会脱节。
- 出参模型里没声明的字段永远出不去；想新增对外字段，必须先加进出参模型，这是刻意的显式放行。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/extra-models/)。

书接上文，多个关联模型这种情况很常见。

特别是用户模型，因为：

下面的代码展示了不同模型处理密码字段的方式，及使用位置的大致思路：

官方本节结构：

- 多个模型
- 关于 `**user_in.model_dump()`
- 减少重复
- `Union` 或 `anyOf`
- Python 3.10 中的 `Union`
- 模型列表
- 任意 `dict` 的响应
- 小结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class UserBase(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;username: str<br>
&nbsp;&nbsp;&nbsp;&nbsp;email: str<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">class UserIn(UserBase):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;password: str            # 只进不出<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">class UserOut(UserBase):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;pass                     # 对外形状<br>
<br>
@app.post(&quot;/users/&quot;, <span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">response_model=UserOut</span>)<br>
def create_user(user: UserIn):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return save_user(user)   # 返回对象含哈希也无妨，会被过滤
</div>

## 项目对照（agent-starter）（增补）

- 现在 `/agent` 返回裸 `dict`，字段全靠手写；下一步应拆 `AgentRequest`（入）与 `AgentResponse`（出），内部调试字段（如原始模型输出）只进不出。
- 工具调用结果里若带密钥、内部路径，靠出参模型过滤比在每个 return 处手动删字段可靠。
- Agent 回复可能是「文本」或「工具调用」两种结构，正适合 Union 响应 + `Literal` 判别字段。
- 类比 Spring：入参 DTO、出参 VO、实体 Entity 三分，`response_model` 相当于框架自动做的 VO 转换。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/extra-models/
下一节 19-response-status-code 讲创建成功为什么该回 201 而不是 200。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 函数返回的对象带 `hashed_password`，但 `response_model=UserOut` 没这个字段，响应里会有它吗？
2. 为什么不能只用一个 `User` 模型同时当入参和出参？
3. Union 响应里两个模型字段很像时，靠什么避免匹配错？

<details><summary>答案</summary>

1. 不会，`response_model` 过滤掉未声明字段。
2. 入参要收密码、出参不能露密码，一个模型无法同时满足；且存库存的是哈希，形状也不同。
3. 给每个模型加 `Literal` 判别字段（如 `pet_type: Literal["cat"]`），按判别值精确匹配。

</details>

## 总结

- **入参、出参、存库三模型分离**：`UserIn`（含 `password`）、`UserOut`（无密码）、`UserInDB`（含 `hashed_password`），不要一个模型走天下。
- **继承消重复**：公共字段放 `UserBase`，子类只加差异字段。
- **`response_model=UserOut` 会过滤**：函数就算返回了带 `hashed_password` 的对象，对外也只剩 `UserOut` 的字段，多余字段被丢弃、缺失字段按模型补默认值或报错。
