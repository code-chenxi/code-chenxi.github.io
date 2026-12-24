---
title: "路径参数 ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 4
slug: stage1-detail-02-path-params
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

## 分段学

### 类型转换与校验

注解写 int，URL 里的 '42' 转成整数 42；写 float、bool、UUID、datetime 也都能转，规则由 Pydantic 负责。

注解写 str 则原样传入（已做 URL 解码，如 %20 变空格）。

校验失败的 422 detail 是列表，每项含 loc（位置）、msg（原因）、type（错误类型），前端可据此定位字段。

```python
@app.get('/calls/{call_id}')
def get_call(call_id: int): ...
# GET /calls/7 -> call_id == 7 (int); GET /calls/x -> 422
```

### 路由顺序的坑

FastAPI 按装饰器执行顺序逐个匹配，第一条路径模板对上的就用它，哪怕后面有更精确的固定路径。

典型事故：`/users/me` 写在 `/users/{user_id}` 后面，me 被当 user_id。解法是固定路径提前，或 user_id 用 int 时 me 转不过去直接 422 暴露问题。

同理 `/items/{item_id}` 与 `/items/{name}` 两条参数路由无法共存区分，先注册的赢。

### 枚举与 path 转换器

枚举类继承 `str, Enum` 后，参数值既是枚举成员又能当字符串比较；`tool.value` 取原始字符串，`tool.name` 取成员名。

枚举的合法值会进 OpenAPI，/docs 里是下拉框，调用方不用猜有哪些工具。

`{file_path:path}` 让参数吃掉后续所有斜杠，适合文件路径类接口；代价是它后面的固定段再也匹配不到，慎用。

```python
@app.get('/files/{file_path:path}')
def read_file(file_path: str):
    return {'file_path': file_path}  # /files/a/b.txt -> 'a/b.txt'
```

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from enum import Enum

class ToolName(str, Enum):
    calc = "calc"
    search = "search"

@app.get("/sessions/{session_id}")
def get_session(session_id: int):
    return {"session_id": session_id, "type": type(session_id).__name__}

@app.get("/tools/{tool}")
def get_tool(tool: ToolName):
    return {"tool": tool.value}
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">class ToolName(str, Enum)</b>：枚举限定合法取值，传非法工具名直接 422，/docs 里是下拉框。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">{session_id}</b>：路径里的占位符，与函数参数同名自动绑定，约等于 @PathVariable。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">session_id: int</b>：注解决定转换：URL 里的字符串转成 int，转不过去 422，函数不执行。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#ea580c">tool.value</b>：枚举成员取 .value 拿原始字符串，.name 是成员名。</span></div></div>
</div>

### 常见坑

- 固定路径写在参数路径后面被吞。
- 路径参数名与函数参数名不一致导致报错/拿不到值。
- 以为路径参数可可选，给它写默认值却仍 404。
- 枚举忘了继承 str，序列化/比较时行为怪异。

### 官方示意图

![路径参数在 /docs（Swagger UI）中的展示，参数声明为整数](/post-images/fastapi-official/02-path-params-image01.png)

<small>图：路径参数在 /docs（Swagger UI）中的展示，参数声明为整数。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-params/](https://fastapi.tiangolo.com/tutorial/path-params/)</small>

![路径参数在 /redoc 中的展示](/post-images/fastapi-official/02-path-params-image02.png)

<small>图：路径参数在 /redoc 中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-params/](https://fastapi.tiangolo.com/tutorial/path-params/)</small>

## 项目对照（agent-starter）

- 以后 Agent 要支持多会话时，`/sessions/{session_id}/messages` 就是典型路径参数用法。
- 工具名若放路径里，用 Enum 限定 calc/search 等合法工具，比拿到字符串再查 TOOLS 字典更早拦截非法值。
- app.py 现在没有路径参数；加「查某次调用记录 /calls/{call_id}」时 call_id 标 int，非法 id 自动 422。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 一问一答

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

- [ ] 能写 int 路径参数并预判非法值的 422
- [ ] 知道固定路径优先注册的原因
- [ ] 能用 Enum 限定合法取值
- [ ] 知道 :path 转换器的用途与代价
