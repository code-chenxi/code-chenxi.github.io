---
title: "请求体字段 Field ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 11
slug: stage1-detail-09-body-fields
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

## 分段学

### 默认值与必填的三种写法

`text: str` 必填；`text: str = 'hi'` 有默认值；`text: str = Field(..., min_length=1)` 必填且带约束。

可选字段惯用 `str | None = None`，或 `Field(None, max_length=100)` 带约束的可选。

字段顺序：必填在前、有默认值在后是 Python 类的硬规则，Field(...) 也算必填。

### 约束与文档信息

约束类参数（min_length、gt 等）参与校验，非法 422；文档类参数（description、examples、title）只进 OpenAPI。

examples 在 Pydantic v2 是列表，传多个示例值；文档里展示第一个或可切换。

约束写进模型的好处：无论数据从 HTTP、数据库还是模型输出来，校验规则只有一份。

```python
text: str = Field(min_length=1, max_length=500,
                  description='用户输入文本', examples=['calc 1+1'])
```

### default_factory 与别名

`default_factory=list/dict/set` 每次新建空容器；也可传自定义函数如 `default_factory=lambda: uuid4().hex` 生成默认 id。

alias 场景：对接外部 JSON 键名不合 Python 习惯时映射；`model_config = ConfigDict(populate_by_name=True)` 后字段名和别名都能传。

序列化输出默认用字段名，要输出别名需 model_dump(by_alias=True)。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from pydantic import BaseModel, Field

class AgentRequest(BaseModel):
    text: str = Field(min_length=1, max_length=500, description="用户输入", examples=["calc 12*8+5"])
    temperature: float = Field(0.7, ge=0, le=2, description="采样温度")
    tags: list[str] = Field(default_factory=list)
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from pydantic import BaseModel, Field<br>
<br>
class AgentRequest(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;text: str = <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">Field(min_length=1, max_length=500, description=&quot;用户输入&quot;, examples=[&quot;calc 12*8+5&quot;])</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;temperature: float = <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">Field(0.7, ge=0, le=2, description=&quot;采样温度&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;tags: list[str] = <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">Field(default_factory=list)</span>
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Field(校验+description+examples)</b>：字段级校验和文档说明写一起，examples 会进 /docs 示例。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Field(0.7, ge=0, le=2)</b>：第一个参数是默认值，ge/le 是数值范围。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">default_factory=list</b>：可变默认值要用工厂函数，每个实例拿到自己的新列表。</span></div></div>
</div>

### 常见坑

- 可变默认值写 = [] / = {} 共享对象。
- 必填字段写在有默认值字段后面，类定义报错。
- description 写了却以为参与校验——它只是文档。
- alias 后没开 populate_by_name，自己传字段名反而 422。

## 项目对照（agent-starter）

- app.py 已用 Field(min_length=1, max_length=500) 限 text，再加 description/examples 后 /docs 更友好。
- ToolCall.args 的 default_factory=dict 是标准写法，千万别写 args: dict = {}（共享可变默认值）。
- 以后加 max_tokens 用 Field(1024, ge=1, le=8192)，把成本上限写进校验层。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 一问一答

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

- [ ] 能用 Field 写约束+描述+示例
- [ ] 知道必填的三种写法
- [ ] 会用 default_factory 处理可变默认值
- [ ] 知道 alias 与 populate_by_name 的配合
