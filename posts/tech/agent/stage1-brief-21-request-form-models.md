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

## 分段学

### 看图学示例

```python
class FeedbackForm(BaseModel):
    model_config = ConfigDict(extra="forbid")
    topic: str = Field(min_length=2, max_length=20)
    score: int = Field(ge=1, le=5)
    comment: str = ""

@app.post("/feedback")
def feedback(data: Annotated[FeedbackForm, Form()]):
    return data.model_dump()
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">extra=&quot;forbid&quot;</b>：表单多传未声明字段直接 422，防拼写错误默默丢失。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Field(ge=1, le=5)</b>：表单值全是字符串，int 字段自动转换并校验范围。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">Annotated[模型, Form()]</b>：整个表单打包成模型，字段校验集中声明。</span></div></div>
</div>

### 官方示意图

![表单模型在 /docs 中的展示](/post-images/fastapi-official/21-request-form-models-image01.png)

<small>图：表单模型在 /docs 中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/request-form-models/](https://fastapi.tiangolo.com/tutorial/request-form-models/)</small>

## 项目对照（agent-starter）

- 将来登录接口的 `username/password` 用 `LoginForm` 模型收，比散字段好维护，也方便加「记住我」等字段。
- 若做无 JS 调试页提交 prompt，表单模型可与 `AgentRequest` 共用校验规则（如长度、去空白），避免两套标准。
- 类比 Spring：`@ModelAttribute` 绑定的表单对象就是这个角色，FastAPI 额外给了 Pydantic 校验。
- 判断标准：字段 ≤3 个散写 `Form()` 即可，更多或要复用就上模型。

## 一问一答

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

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/request-form-models/
查询参数、Cookie、请求头也有同样的模型化写法（07/15/16 节），思路一致。
