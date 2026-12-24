---
title: "请求体更新 PUT/PATCH"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 29
slug: stage1-brief-27-body-updates
summary: "PUT 是全量替换（请求体即新对象完整状态），PATCH 是部分更新（只改传了的字段），PATCH 的关键是 exclude_unset=True。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 27-body-updates</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/body-updates/">https://fastapi.tiangolo.com/tutorial/body-updates/</a></small>

**PUT 是全量替换（请求体即新对象完整状态），PATCH 是部分更新（只改传了的字段）**，PATCH 的关键是 `exclude_unset=True`。

## 本节目标

- 能说清 PUT 全量替换与 PATCH 部分更新的语义区别。
- 会用全可选模型 + `exclude_unset` 实现正确的 PATCH。
- 理解「没传」与「传了 null」的区别及测试覆盖点。

## 核心要点速览

- PUT 入参用完整模型：必填字段缺失 422，可选字段没传就回默认值，旧值被冲掉——这是替换语义，不是 bug。
- PATCH 入参用全可选模型：所有字段 `| None = None`，客户端只传要改的。
- **`patch.model_dump(exclude_unset=True)` 只取客户端真正传了的字段**，这是区分「没传」与「传了 null」的唯一可靠办法。
- 合并写法：`updated = stored.model_copy(update=update_dict)`，生成新对象再存回，不直接改原对象。
- 显式传 `{"note": null}` 表示清空该字段，`exclude_unset` 能识别它传了；用 `exclude_none` 则会把清空意图吞掉，别用错。
- PUT 幂等：同一请求重复发结果相同；PATCH 一般也应设计成幂等（传目标状态而非增量）。
- 更新不存在的资源：PATCH 回 404；PUT 可按约定创建（upsert）或 404，团队内统一并写进文档。
- 并发更新防覆盖：进阶可加版本号/ETag，本节先掌握语义区别。
- 类比 Spring：PUT/PATCH 语义与框架无关，是 HTTP 约定；FastAPI 提供的是 `exclude_unset` 这把钥匙。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/body-updates/)。

更新数据可以使用 [HTTP `PUT`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Methods/PUT) 操作。

把输入数据转换为以 JSON 格式存储的数据（比如，使用 NoSQL 数据库时），可以使用 `jsonable_encoder`。例如，把 `datetime` 转换为 `str`。

app = FastAPI()

官方本节结构：

- 用 `PUT` 替换式更新
- 关于替换的警告
- 用 `PATCH` 进行部分更新
- 使用 Pydantic 的 `exclude_unset` 参数
- 使用 Pydantic 的 `update` 参数
- 部分更新小结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class TaskPatch(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;title: str | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;done: bool | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;note: str | None = None<br>
<br>
@app.patch(&quot;/tasks/{task_id}&quot;, response_model=Task)<br>
def patch_task(task_id: int, patch: TaskPatch):<br>
&nbsp;&nbsp;&nbsp;&nbsp;stored = tasks[task_id]<br>
&nbsp;&nbsp;&nbsp;&nbsp;update = <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">patch.model_dump(exclude_unset=True)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;updated = <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">stored.model_copy(update=update)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;tasks[task_id] = updated<br>
&nbsp;&nbsp;&nbsp;&nbsp;return updated
</div>

## 项目对照（agent-starter）（增补）

- 待办工具的任务将来要支持「标记完成」：PATCH `{"done": true}` 只改状态，不必回传整个任务。
- 会话设置（标题、模型选项）部分更新同理，PATCH 避免前端先查再全量回写。
- Agent 工具若提供 update 类操作，参数设计应区分全量与部分，语义写清防模型误用。
- 测试要覆盖三例：只改一字段其余不变、显式 null 清空、PUT 冲掉旧值，示例已含。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/body-updates/
下一节 28 进入依赖注入，这是 FastAPI 最重要的机制之一。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. PUT 没传可选字段会怎样？
2. `exclude_unset` 与 `exclude_none` 区别，PATCH 该用哪个？
3. 为什么合并时用 `model_copy(update=...)` 而不是直接改原对象字段？

<details><summary>答案</summary>

1. 回默认值，旧值被替换冲掉，这是全量语义。
2. unset 按「传没传」过滤，none 按「值是不是 null」过滤；PATCH 要区分没传与传 null，用 exclude_unset。
3. 生成新对象更干净，避免原对象被多处引用时改一处动全身，也方便校验后整体存回。

</details>

## 总结

- PUT 入参用完整模型：必填字段缺失 422，可选字段没传就回默认值，旧值被冲掉——这是替换语义，不是 bug。
- PATCH 入参用全可选模型：所有字段 `| None = None`，客户端只传要改的。
- **`patch.model_dump(exclude_unset=True)` 只取客户端真正传了的字段**，这是区分「没传」与「传了 null」的唯一可靠办法。
