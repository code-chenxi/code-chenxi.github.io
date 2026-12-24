---
title: "表单模型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 23
slug: stage1-brief-21-request-form-models
summary: "表单字段多了就收进 Pydantic 模型，用 Annotated[模型, Form()] 声明，校验、默认值、文档都回到模型里统一管。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 21-request-form-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-form-models/">https://fastapi.tiangolo.com/tutorial/request-form-models/</a></small>

**表单字段多了就收进 Pydantic 模型，用 `Annotated[模型, Form()]` 声明**，校验、默认值、文档都回到模型里统一管。

## 本节目标

- 会把散写的 `Form()` 字段收进 Pydantic 模型并正确声明。
- 理解 `extra="forbid"` 的价值与表单模型的能力边界。
- 能判断什么时候用散字段、什么时候用模型。

## 核心要点速览

- 写法核心：`data: Annotated[FeedbackForm, Form()]`，模型每个字段就是一个表单字段。
- 约束写在模型里：`Field(min_length=2)`、`Field(ge=1, le=5)`，与 JSON 请求体模型完全同一套。
- 默认值即可选字段，`list[str]` 字段收同名重复值（如 `tags=快&tags=准`）。
- **`extra="forbid"` 值得开**：多传未声明字段直接 422，字段名拼错（如 `scroe`）不会被静默吞掉。
- 与 JSON 模型的区别只在编码：表单值全是字符串再转换，`score="5"` 变 `5`、`remember="true"` 变 `True`。
- 模型可复用：同一个 `LoginForm` 可被多个接口共用，也能脱离 HTTP 单独做单元测试。
- 函数签名只剩一个参数，字段增删只动模型，不动签名，接口层更干净。
- 客户端发送不变：`data=` 传字典，列表值自动展开成同名多值。
- 嵌套模型在表单里基本用不了：表单是扁平键值，需要嵌套就改 JSON。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/request-form-models/)。

你可以在 FastAPI 中使用 **Pydantic 模型**声明**表单字段**。

你只需声明一个 **Pydantic 模型**，其中包含你希望接收的**表单字段**，然后将参数声明为 `Form`：

from fastapi import FastAPI, Form
from pydantic import BaseModel

官方本节结构：

- 表单的 Pydantic 模型
- 检查文档
- 禁止额外的表单字段
- 组合表单模型
- 可选表单模型
- 可选的表单模型联合类型
- 组合表单模型联合类型
- 表单模型与文件
- 总结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
class FeedbackForm(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">model_config = ConfigDict(extra=&quot;forbid&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;topic: str = Field(min_length=2, max_length=20)<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">score: int = Field(ge=1, le=5)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;comment: str = &quot;&quot;<br>
<br>
@app.post(&quot;/feedback&quot;)<br>
def feedback(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">data: Annotated[FeedbackForm, Form()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return data.model_dump()
</div>

## 项目对照（agent-starter）（增补）

- 将来登录接口的 `username/password` 用 `LoginForm` 模型收，比散字段好维护，也方便加「记住我」等字段。
- 若做无 JS 调试页提交 prompt，表单模型可与 `AgentRequest` 共用校验规则（如长度、去空白），避免两套标准。
- 类比 Spring：`@ModelAttribute` 绑定的表单对象就是这个角色，FastAPI 额外给了 Pydantic 校验。
- 判断标准：字段 ≤3 个散写 `Form()` 即可，更多或要复用就上模型。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/request-form-models/
查询参数、Cookie、请求头也有同样的模型化写法（07/15/16 节），思路一致。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 表单模型和 JSON 请求体模型，声明写法差在哪？
2. `extra="forbid"` 防的是什么问题？
3. 表单模型里能嵌套另一个模型吗，为什么？

<details><summary>答案</summary>

1. 表单模型要写 `Annotated[模型, Form()]`，JSON 模型直接写模型类型即可。
2. 多传/拼错字段名被静默忽略；开了之后直接 422 暴露问题。
3. 基本不能，表单编码是扁平键值，没有嵌套结构，复杂数据改 JSON。

</details>

## 总结

- 写法核心：`data: Annotated[FeedbackForm, Form()]`，模型每个字段就是一个表单字段。
- 约束写在模型里：`Field(min_length=2)`、`Field(ge=1, le=5)`，与 JSON 请求体模型完全同一套。
- 默认值即可选字段，`list[str]` 字段收同名重复值（如 `tags=快&tags=准`）。
