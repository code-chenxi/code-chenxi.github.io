---
title: "请求体字段 Field ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 11
slug: stage1-brief-09-body-fields
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/body-fields/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 09-body-fields</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/body-fields/">https://fastapi.tiangolo.com/tutorial/body-fields/</a></small>

`Field()` 是模型字段的控制台：默认值、长度/数值约束、描述、示例、别名全在这里。app.py 的 text 限长就是它。

## 本节目标

- 能用 Field 写约束+描述+示例
- 知道必填的三种写法
- 会用 default_factory 处理可变默认值
- 知道 alias 与 populate_by_name 的配合

## 核心要点速览

- **`Field(default, ...)` 第一个参数是默认值**；必填字段用 `Field(...)`（省略号表示必填）或干脆不写 Field。
- **字符串约束**：`Field(min_length=1, max_length=500)`；数值约束 gt/ge/lt/le 与 Path/Query 完全一致。
- **`description` 进文档**：写清字段含义、单位、取值说明，/docs 自动展示，是给调用方的说明书。
- **`examples` 给示例值**：`Field(examples=['calc 12*8+5'])`，文档里可一键填充试调。
- **可变默认值用 `default_factory`**：`Field(default_factory=dict/list)`，避免多实例共享同一对象（app.py 的 ToolCall.args 就是）。
- **别名 alias**：JSON 键想用 `user-name` 或驼峰时 `Field(alias='userName')`，配 populate_by_name 允许两种写法。
- **deprecated=True** 标记字段弃用；**exclude** 等序列化选项也在 Field 里控制。
- **Field 与 Query/Path 同构**：学会一套约束参数名，三处通用，这是 FastAPI 声明式校验的核心设计。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/body-fields/)。

与在*路径操作函数*中使用 `Query`、`Path` 、`Body` 声明校验与元数据的方式一样，可以使用 Pydantic 的 `Field` 在 Pydantic 模型内部声明校验和元数据。

首先，从 Pydantic 中导入 `Field`：

from fastapi import Body, FastAPI
from pydantic import BaseModel, Field

官方本节结构：

- 导入 `Field`
- 声明模型属性
- 添加更多信息
- 小结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from pydantic import BaseModel, Field<br>
<br>
class AgentRequest(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;text: str = <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">Field(min_length=1, max_length=500, description=&quot;用户输入&quot;, examples=[&quot;calc 12*8+5&quot;])</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;temperature: float = <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">Field(0.7, ge=0, le=2, description=&quot;采样温度&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;tags: list[str] = <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">Field(default_factory=list)</span>
</div>

## 项目对照（agent-starter）（增补）

- app.py 已用 Field(min_length=1, max_length=500) 限 text，再加 description/examples 后 /docs 更友好。
- ToolCall.args 的 default_factory=dict 是标准写法，千万别写 args: dict = {}（共享可变默认值）。
- 以后加 max_tokens 用 Field(1024, ge=1, le=8192)，把成本上限写进校验层。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. Field(...) 里的省略号表示什么？
   <details><summary>看答案</summary>
   该字段必填、无默认值。
   </details>
2. list/dict 默认值为什么用 default_factory？
   <details><summary>看答案</summary>
   避免所有实例共享同一个可变对象，改一个全变。
   </details>
3. description 和 examples 去哪了？
   <details><summary>看答案</summary>
   进 OpenAPI 文档，/docs 展示并可填充试调。
   </details>

## 总结

- **`Field(default, ...)` 第一个参数是默认值**
- **字符串约束**：`Field(min_length=1, max_length=500)`。
- **`description` 进文档**：写清字段含义、单位、取值说明，/docs 自动展示，是给调用方的说明书。
