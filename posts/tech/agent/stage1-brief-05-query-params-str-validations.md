---
title: "查询参数字符串校验 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 7
slug: stage1-brief-05-query-params-str-validations
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/query-params-str-validations/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 05-query-params-str-validations</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/query-params-str-validations/">https://fastapi.tiangolo.com/tutorial/query-params-str-validations/</a></small>

光有类型不够：搜索词不能太长、不能全是空格、格式要合规。用 `Annotated[str, Query(...)]` 给查询参数加长度、正则、别名等校验与文档信息。

## 本节目标

- 能用 Annotated + Query 写限长校验
- 知道 pattern 的匹配语义与锚点
- 会用 alias 处理连字符参数名
- 会接收列表型查询参数

## 核心要点速览

- **现代写法 `Annotated[str | None, Query(max_length=50)] = None`**：类型和校验规则分开写，默认值仍在等号后。
- **字符串校验三件套**：`min_length`、`max_length`、`pattern`（正则，旧版叫 regex）；不满足返回 422。
- **`Query()` 还能带文档信息**：title、description、examples 会进 /docs，让调用方知道怎么传。
- **别名 alias**：URL 里想用 `item-query` 这种带连字符的名字（Python 变量名不能有连字符），用 `Query(alias='item-query')` 映射。
- **列表查询参数**：`Annotated[list[str], Query()] = []` 对应 `?tag=a&tag=b`，同名参数重复出现收成列表。
- **deprecated=True** 标记参数已弃用，文档里划线提示，适合接口演进时过渡。
- **校验写在参数声明处而非函数体里**：非法请求在进函数前就被 422 挡掉，函数只处理合法数据。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/query-params-str-validations/)。

**FastAPI** 允许你为参数声明额外的信息和校验。

让我们以下面的应用为例：

app = FastAPI()

官方本节结构：

- 额外校验
- 导入 `Query` 和 `Annotated`
- 在 `q` 参数的类型中使用 `Annotated`
- 在 `q` 的 `Annotated` 中添加 `Query`
- 另一种（旧的）方式：把 `Query` 作为默认值
- 在默认值中使用 `Query` 或在 `Annotated` 中使用 `Query`
- `Annotated` 的优势
- 添加更多校验
- 添加正则表达式
- 默认值
- 必填参数
- 必填参数与 `None`
- 查询参数列表 / 多个值
- 具有默认值的查询参数列表 / 多个值
- 声明更多元数据
- 别名参数
- 弃用参数
- 从 OpenAPI 中排除参数
- 自定义校验
- 理解这段代码
- 总结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Query<br>
<br>
@app.get(&quot;/search&quot;)<br>
def search(q: <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">Annotated[str, Query(min_length=1, max_length=50, pattern=r&quot;^[\w ]+$&quot;)]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;q&quot;: q}</span><br>
<br>
@app.get(&quot;/calls&quot;)<br>
def list_calls(tag: <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">Annotated[list[str], Query()]</span> = []):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;tag&quot;: tag}  # ?tag=calc&amp;tag=search
</div>

## 项目对照（agent-starter）（增补）

- Agent 历史搜索接口的 keyword 应限长（如 max_length=100），防止超长查询打爆日志/数据库。
- 工具名过滤参数若用查询参数，可用 pattern 限定字符集，或更推荐 Enum（第2节思路）。
- app.py 的 text 限长用的是 Field（请求体版），Query 是查询参数版，规则参数名一致、学一套通两处。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. Annotated 里 Query 的位置和默认值位置分别是？
   <details><summary>看答案</summary>
   校验规则在 Annotated 第二个参数的 Query() 里，默认值写在等号后。
   </details>
2. URL 参数名带连字符怎么办？
   <details><summary>看答案</summary>
   Query(alias='item-query')，函数内仍用合法变量名。
   </details>
3. ?tag=a&tag=b 怎么接收？
   <details><summary>看答案</summary>
   Annotated[list[str], Query()]，得到 ['a','b']。
   </details>

## 总结

- **现代写法 `Annotated[str | None, Query(max_length=50)] = None`**：类型和校验规则分开写，默认值仍在等号后。
- **字符串校验三件套**：`min_length`、`max_length`、`pattern`（正则，旧版叫 regex）。
- **`Query()` 还能带文档信息**：title、description、examples 会进 /docs，让调用方知道怎么传。
