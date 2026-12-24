---
title: "查询参数模型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 9
slug: stage1-detail-07-query-param-models
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/query-param-models/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 07-query-param-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/query-param-models/">https://fastapi.tiangolo.com/tutorial/query-param-models/</a></small>

查询参数一多（分页+过滤+排序七八个），逐个写在函数签名里又长又难复用。把它们收进一个 BaseModel，用 `Annotated[Model, Query()]` 一次注入。

## 本节目标

- 能定义并注入查询参数模型
- 知道 extra='forbid' 的作用
- 能判断逐个参数与模型的取舍

## 核心要点速览

- **查询参数模型 = 普通 BaseModel + `Annotated[FilterParams, Query()]`**，字段即查询参数，默认值/校验规则写在模型里。
- **模型里可用 Field 加约束**：`limit: int = Field(10, ge=1, le=100)`，和请求体字段同一套写法。
- **`model_config = ConfigDict(extra='forbid')`** 让未知查询参数直接 422，拼错参数名不再被静默忽略。
- **模型可跨接口复用**：多个列表接口共用同一套分页过滤参数，改一处全生效。
- **函数里拿到的是模型对象**：`params.limit`、`params.offset` 属性访问，有补全。
- **与逐个参数的取舍**：参数 ≤3 个逐个写更直白；成组出现、要复用、要 forbid 未知参数时用模型。
- **字段名即参数名**，要别名（如 order-by）用 Field(alias=...) 并配 populate_by_name。

## 分段学

### 模型定义与字段约束

字段默认值、Field 约束、类型注解与请求体模型完全一致，之前学的 BaseModel 知识直接迁移。

必填查询参数在模型里就是无默认值字段，缺失 422，loc 指向 query 下的字段名。

Literal 类型可限定枚举式取值：`order_by: Literal['created_at','tool'] = 'created_at'`，非法值 422 且文档有下拉。

```python
class PageParams(BaseModel):
    model_config = ConfigDict(extra='forbid')
    limit: int = Field(10, ge=1, le=100)
    offset: int = Field(0, ge=0)
```

### 注入与使用

`Annotated[PageParams, Query()]` 告诉 FastAPI：这个模型从查询字符串组装，而不是请求体——少了 Query() 它会被当请求体，这是最常见的坑。

函数内 params 是校验完毕的对象；转 dict 用 model_dump()，方便拼查询条件。

模型参数可与路径参数共存：`/sessions/{id}/messages` + PageParams 模型，没问题。

### 复用与演进

分页模型被多个接口共用后，加字段（如 keyword）所有接口同时获得，要确认这是否符合预期。

不同接口需要略有差异时可继承：`class CallParams(PageParams): tool: str | None = None`。

模型即文档：字段的 description 会进 /docs，分页语义写一处处处可见。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from typing import Annotated
from fastapi import Query
from pydantic import BaseModel, ConfigDict, Field

class PageParams(BaseModel):
    model_config = ConfigDict(extra="forbid")
    limit: int = Field(10, ge=1, le=100)
    offset: int = Field(0, ge=0)
    keyword: str | None = None

@app.get("/calls")
def list_calls(params: Annotated[PageParams, Query()]):
    return params.model_dump()
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Query<br>
from pydantic import BaseModel, ConfigDict, Field<br>
<br>
class PageParams(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">model_config = ConfigDict(extra=&quot;forbid&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">limit: int = Field(10, ge=1, le=100)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;offset: int = Field(0, ge=0)<br>
&nbsp;&nbsp;&nbsp;&nbsp;keyword: str | None = None<br>
<br>
@app.get(&quot;/calls&quot;)<br>
def list_calls(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">params: Annotated[PageParams, Query()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return params.model_dump()
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">extra=&quot;forbid&quot;</b>：多传未声明的查询参数直接 422，不默默吞掉拼写错误。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Field(10, ge=1, le=100)</b>：模型字段带默认值和范围校验，分页参数打包成一个模型复用。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">Annotated[PageParams, Query()]</b>：整个模型当查询参数：?limit=5&offset=0 自动组装成对象。</span></div></div>
</div>

### 常见坑

- 忘了 Query()，模型被当请求体，GET 带参却 422。
- 没开 extra='forbid'，拼错参数名被静默忽略。
- 把只用一次的两个参数也抽模型，过度设计。
- 继承扩展时忘了父类 extra 配置是否符合新接口。

### 官方示意图

![查询参数模型在 /docs 中的展示](/post-images/fastapi-official/07-query-param-models-image01.png)

<small>图：查询参数模型在 /docs 中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/query-param-models/](https://fastapi.tiangolo.com/tutorial/query-param-models/)</small>

## 项目对照（agent-starter）

- Agent 调用历史、会话列表、工具列表将来都用同一套分页参数，抽 PageParams 模型复用正合适。
- extra='forbid' 能抓出调用方把 limit 拼成 limt 的错误，而不是默默返回默认 10 条让人困惑。
- 排序字段 order_by 若限定取值，可在模型里用 Literal['time','tool'] 约束。

## 一问一答

1. 查询参数模型怎么注入函数？
   <details><summary>看答案</summary>
   参数标注 Annotated[模型类, Query()]。
   </details>
2. extra='forbid' 解决什么问题？
   <details><summary>看答案</summary>
   未知/拼错的查询参数直接 422，而不是被忽略用默认值。
   </details>
3. 什么时候不值得用模型？
   <details><summary>看答案</summary>
   参数很少且不复用时，逐个写更直白。
   </details>

## 总结

- **查询参数模型 = 普通 BaseModel + `Annotated[FilterParams, Query()]`**，字段即查询参数，默认值/校验规则写在模型里。
- **模型里可用 Field 加约束**：`limit: int = Field(10, ge=1, le=100)`，和请求体字段同一套写法。
- **`model_config = ConfigDict(extra='forbid')`**让未知查询参数直接 422，拼错参数名不再被静默忽略。

- [ ] 能定义并注入查询参数模型
- [ ] 知道 extra='forbid' 的作用
- [ ] 能判断逐个参数与模型的取舍
