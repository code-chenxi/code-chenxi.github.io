---
title: "查询参数 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 5
slug: stage1-brief-03-query-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/query-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 03-query-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/query-params/">https://fastapi.tiangolo.com/tutorial/query-params/</a></small>

URL 问号后面的 `?limit=10&offset=0` 就是查询参数。函数参数只要不在路径模板里、又是简单类型，FastAPI 自动把它当查询参数。

## 本节目标

- 能区分路径/查询/请求体参数的判定规则
- 能写可选与必填查询参数并预判 422
- 知道 bool 查询参数的解析范围
- 能为列表接口设计分页查询参数

## 核心要点速览

- **不在路径里的简单类型参数 = 查询参数**：`def list_calls(limit: int = 10)` 对应 `?limit=10`，不用任何装饰器标注。
- **有默认值 = 可选，没默认值 = 必填**：必填查询参数缺失返回 422；`str | None = None` 是可选且可为空的惯用写法。
- **类型同样自动转换**：`?limit=abc` 而 limit: int 时 422；bool 参数接受 true/false/1/0/on/off 等多种写法。
- **路径参数与查询参数可混用**：`/sessions/{session_id}/messages?limit=20`，前者定位资源、后者控制返回方式。
- **查询参数适合过滤、分页、排序**这类「不改变资源身份」的选项；定位某个资源用路径参数。
- **默认值写在函数签名里就是文档默认值**，/docs 会展示，调用方不传就用它。
- **和 Spring 对照**：≈ `@RequestParam`，只是 FastAPI 靠「不在路径里」自动推断，不用逐个标注。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/query-params/)。

声明的参数不是路径参数时，路径操作函数会把该参数自动解释为“查询”参数。

app = FastAPI()

fake_items_db = [{"item_name": "Foo"}, {"item_name": "Bar"}, {"item_name": "Baz"}]

官方本节结构：

- 默认值
- 可选参数
- 查询参数类型转换
- 多个路径和查询参数
- 必选查询参数

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.get(&quot;/sessions/{session_id}/messages&quot;)<br>
def list_messages(session_id: int, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">limit: int = 10</span>, <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">keyword: str | None = None</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;session_id&quot;: session_id, &quot;limit&quot;: limit, &quot;keyword&quot;: keyword}<br>
# GET /sessions/3/messages<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">?limit=5&amp;keyword=calc</span>
</div>

## 项目对照（agent-starter）（增补）

- 给 Agent 加调用历史列表时，`GET /calls?limit=20&tool=calc` 的 limit/tool 就是查询参数。
- 分页三件套 limit/offset 或 page/size 是查询参数的经典场景，默认值给合理上限防止一次拉爆。
- 调试开关如 `?debug=true` 也放查询参数，但别把密钥放 URL 里（会进日志）。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 参数有默认值和没默认值，调用方不传时分别怎样？
   <details><summary>看答案</summary>
   有默认值用默认值继续；没默认值是必填，缺失返回 422。
   </details>
2. `?verbose=1` 而 verbose: bool，结果是？
   <details><summary>看答案</summary>
   True；bool 解析接受 1/true/on/yes 等。
   </details>
3. 过滤条件该放路径还是查询？
   <details><summary>看答案</summary>
   查询参数；路径用于定位资源本身。
   </details>

## 总结

- **不在路径里的简单类型参数 = 查询参数**：`def list_calls(limit: int = 10)` 对应 `?limit=10`，不用任何装饰器标注。
- **有默认值 = 可选，没默认值 = 必填**：必填查询参数缺失返回 422。
- **类型同样自动转换**：`?limit=abc` 而 limit: int 时 422。
