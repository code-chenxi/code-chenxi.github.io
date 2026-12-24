---
title: "路径参数 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 4
slug: stage1-brief-02-path-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/path-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 02-path-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/path-params/">https://fastapi.tiangolo.com/tutorial/path-params/</a></small>

把 URL 里的一段变成函数参数：`/sessions/{session_id}`。类型注解决定它被转成 int 还是 str，转换失败自动 422，不用手写校验。

## 本节目标

- 能写 int 路径参数并预判非法值的 422
- 知道固定路径优先注册的原因
- 能用 Enum 限定合法取值
- 知道 :path 转换器的用途与代价

## 核心要点速览

- **路径里 `{名字}` 与函数参数同名**，FastAPI 把该段字符串按注解类型转换后传入，如 `session_id: int` 收到的是整数。
- **转换失败返回 422** 并在 detail 里指出位置（loc 含 path），函数根本不会被执行。
- **固定路径必须写在参数路径前面**：先定义 `/sessions/me` 再定义 `/sessions/{session_id}`，否则 me 会被当成 session_id 去转 int 而 422。
- **枚举参数用 `Enum` 子类**：`class ModelName(str, Enum)`，传非法值 422，/docs 里自动变成下拉选项。
- **想捕获含斜杠的整段路径用 `:path` 转换器**：`/files/{file_path:path}` 能匹配 `a/b/c.txt`。
- **路径参数永远必填**——它在 URL 里，没有就不匹配路由（404），不存在「可选路径参数」的概念，可选就用查询参数。
- **和 Spring 对照**：`{session_id}` + 参数 ≈ `@GetMapping("/sessions/{id}")` + `@PathVariable`，只是 FastAPI 靠同名自动绑定。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/path-params/)。

你可以使用与 Python 字符串格式化相同的语法声明路径“参数”或“变量”：

app = FastAPI()

@app.get("/items/{item_id}")
async def read_item(item_id):
    return {"item_id": item_id}
```

官方本节结构：

- 声明路径参数的类型
- 数据转换
- 数据校验
- 文档
- 基于标准的好处，备选文档
- Pydantic
- 顺序很重要
- 预设值
- 创建 `Enum` 类
- 声明*路径参数*
- 查看文档
- 使用 Python *枚举*
- 包含路径的路径参数
- OpenAPI 支持
- 路径转换器
- 小结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from enum import Enum<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class ToolName(str, Enum):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;calc = &quot;calc&quot;<br>
&nbsp;&nbsp;&nbsp;&nbsp;search = &quot;search&quot;<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/sessions/{session_id}&quot;)</span><br>
def get_session(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">session_id: int</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;session_id&quot;: session_id, &quot;type&quot;: type(session_id).__name__}<br>
<br>
@app.get(&quot;/tools/{tool}&quot;)<br>
def get_tool(tool: ToolName):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;tool&quot;: tool.value}</span>
</div>

## 项目对照（agent-starter）（增补）

- 以后 Agent 要支持多会话时，`/sessions/{session_id}/messages` 就是典型路径参数用法。
- 工具名若放路径里，用 Enum 限定 calc/search 等合法工具，比拿到字符串再查 TOOLS 字典更早拦截非法值。
- app.py 现在没有路径参数；加「查某次调用记录 /calls/{call_id}」时 call_id 标 int，非法 id 自动 422。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. GET /sessions/abc 而 session_id: int，会发生什么？
   <details><summary>看答案</summary>
   422 校验错误，函数不执行；detail 的 loc 为 ['path','session_id']。
   </details>
2. 为什么 /sessions/me 要定义在 /sessions/{session_id} 前面？
   <details><summary>看答案</summary>
   路由按注册顺序匹配，me 若先被参数路由吞掉会转 int 失败 422，永远到不了 me 的函数。
   </details>
3. 路径参数能设默认值变可选吗？
   <details><summary>看答案</summary>
   不能；路径段不存在则路由不匹配 404。可选参数用查询参数。
   </details>

## 总结

- **路径里 `{名字}` 与函数参数同名**，FastAPI 把该段字符串按注解类型转换后传入，如 `session_id: int` 收到的是整数。
- **转换失败返回 422**并在 detail 里指出位置（loc 含 path），函数根本不会被执行。
- **固定路径必须写在参数路径前面**：先定义 `/sessions/me` 再定义 `/sessions/{session_id}`，否则 me 会被当成 session_id 去转 int 而 422。
