---
title: "响应状态码⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 21
slug: stage1-brief-19-response-status-code
summary: "状态码是接口契约的一部分：创建回 201、已受理回 202、删除无内容回 204，在装饰器里用 status_code= 声明。默认成功码是 200，但语义不对时要改：新建资源 201 Created 是最常见的修正。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 19-response-status-code</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/response-status-code/">https://fastapi.tiangolo.com/tutorial/response-status-code/</a></small>

**状态码是接口契约的一部分：创建回 201、已受理回 202、删除无内容回 204**，在装饰器里用 `status_code=` 声明。

## 本节目标

- 能为创建、受理、删除、查询四类操作选对成功状态码。
- 会在装饰器声明状态码，也会用注入 `Response` 动态改码。
- 理解状态码是契约而非装饰，能落到 agent-starter 的接口设计。

## 核心要点速览

- 默认成功码是 200，但语义不对时要改：**新建资源 201 Created** 是最常见的修正。
- **202 Accepted**：请求已受理但还没处理完，长任务、异步 Agent 执行适合它，客户端之后再查结果。
- **204 No Content**：成功且没有返回体，典型是 DELETE；此时函数不要再 return 内容。
- 写法：`@app.post("/tasks/", status_code=status.HTTP_201_CREATED)`，**用 `status` 常量不用裸数字**，可读且防打错。
- 也可以直接写整数 `status_code=201`，但团队代码里常量更清楚，IDE 还能补全。
- 状态码声明同时进 OpenAPI 文档，调用方看文档就知道成功时回什么码。
- 需要按情况动态改码时，注入 `Response` 参数改 `response.status_code`，同时仍可 `return` 数据。
- 错误码别用这招硬凑：找不到资源抛 `HTTPException(404)`（24 节），校验失败框架自动 422。
- 2xx 是成功、4xx 是调用方错、5xx 是服务端错；**把业务失败伪装成 200 + `{"ok": false}` 会让监控和重试逻辑全部失效**。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/response-status-code/)。

与指定响应模型的方式相同，在以下任意*路径操作*中，可以使用 `status_code` 参数声明用于响应的 HTTP 状态码：

app = FastAPI()

@app.post("/items/", status_code=201)
async def create_item(name: str):
    return {"name": name}
```

官方本节结构：

- 关于 HTTP 状态码
- 状态码名称快捷方式
- 更改默认状态码

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import status<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.post(&quot;/tasks/&quot;</span>, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">status_code=status.HTTP_201_CREATED</span>)<br>
def create_task(task: TaskIn):<br>
&nbsp;&nbsp;&nbsp;&nbsp;...<br>
<br>
@app.delete(&quot;/tasks/{task_id}&quot;, <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">status_code=status.HTTP_204_NO_CONTENT</span>)<br>
def delete_task(task_id: int):<br>
&nbsp;&nbsp;&nbsp;&nbsp;...
</div>

## 项目对照（agent-starter）（增补）

- 现在 `/agent` 无论成败细节都回 200 或抛 422；将来「提交 Agent 任务」应回 202 + 任务 id，轮询接口再回结果。
- 新增「创建会话/保存待办」类接口时回 201，删除会话回 204，前端按码分发不用解析文案。
- 工具执行失败目前抛 422；要区分「模型输出不合法」（422）与「工具内部崩了」（500 或业务码），状态码就是分界线。
- 类比 Spring：`@ResponseStatus(HttpStatus.CREATED)` 或返回 `ResponseEntity`，FastAPI 的 `status_code=` 是前者，注入 `Response` 近似后者。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/response-status-code/
状态码全表不必背，记住 200/201/202/204、400/401/403/404/409/422、500 即可。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 创建资源成功为什么不用默认的 200？
2. 204 响应里能带 JSON 返回体吗？
3. 动态改状态码又想 return 数据，怎么做？

<details><summary>答案</summary>

1. 201 明确表示「新建了资源」，调用方与监控可据此区分普通成功与创建成功，符合 HTTP 语义。
2. 不能，204 表示无内容，带了也会被忽略或引起客户端解析问题。
3. 注入 `Response` 参数，改 `response.status_code` 后照常 `return` 数据。

</details>

## 总结

- 默认成功码是 200，但语义不对时要改：**新建资源 201 Created** 是最常见的修正。
- **202 Accepted**：请求已受理但还没处理完，长任务、异步 Agent 执行适合它，客户端之后再查结果。
- **204 No Content**：成功且没有返回体，典型是 DELETE。
