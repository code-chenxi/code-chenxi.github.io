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

## 分段学

### 看图学示例

```python
class TaskPatch(BaseModel):
    title: str | None = None
    done: bool | None = None
    note: str | None = None

@app.patch("/tasks/{task_id}", response_model=Task)
def patch_task(task_id: int, patch: TaskPatch):
    stored = tasks[task_id]
    update = patch.model_dump(exclude_unset=True)
    updated = stored.model_copy(update=update)
    tasks[task_id] = updated
    return updated
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">TaskPatch 模型</b>：PATCH 模型字段全可选，只传要改的字段。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">exclude_unset=True</b>：只取客户端真传了的字段，没传的不覆盖旧值，这是 PATCH 的关键。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">model_copy(update=...)</b>：在旧对象副本上应用更新，不直接改原对象。</span></div></div>
</div>

## 项目对照（agent-starter）

- 待办工具的任务将来要支持「标记完成」：PATCH `{"done": true}` 只改状态，不必回传整个任务。
- 会话设置（标题、模型选项）部分更新同理，PATCH 避免前端先查再全量回写。
- Agent 工具若提供 update 类操作，参数设计应区分全量与部分，语义写清防模型误用。
- 测试要覆盖三例：只改一字段其余不变、显式 null 清空、PUT 冲掉旧值，示例已含。

## 一问一答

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

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/body-updates/
下一节 28 进入依赖注入，这是 FastAPI 最重要的机制之一。
