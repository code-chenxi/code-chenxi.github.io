---
title: "请求体更新 PUT/PATCH"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 29
slug: stage1-detail-27-body-updates
summary: "能说清 PUT 全量替换与 PATCH 部分更新的语义区别。会用全可选模型 + exclude_unset 实现正确的 PATCH。理解「没传」与「传了 null」的区别及测试覆盖点。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 27-body-updates</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/body-updates/">https://fastapi.tiangolo.com/tutorial/body-updates/</a></small>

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

### 两种更新语义

- **PUT**：请求体是资源的新完整状态。服务端用它整体替换旧对象，没传的字段按默认值或报错，旧值不保留。
- **PATCH**：请求体只含要改的字段，未提及的字段保持原样。
选哪个看调用方手里有什么：编辑表单拿到完整对象用 PUT；列表里点一下「完成」只改一个状态用 PATCH，强迫前端先查全量再回写既啰嗦又有并发覆盖风险。
两者都应幂等：同一请求重发结果不变，PATCH 传目标值（`done: true`）而非增量（`toggle`）就满足。

### PUT 实现

```python
class Task(BaseModel):
    title: str
    done: bool = False
    note: str | None = None

@app.put("/tasks/{task_id}", response_model=Task)
def replace_task(task_id: int, task: Task):
    tasks[task_id] = task
    return task
```

入参就是完整模型，校验自动完成：缺 `title` 直接 422。示例验证了 PUT `{"title": "写月报"}` 后 `done` 回 False、`note` 回 None——旧值被冲掉是替换语义的必然结果，调用方必须知情。
资源不存在时 PUT 怎么办：可创建（upsert，id 由客户端指定时常见）或 404，选一种并写进接口文档，不要两种混用。

### PATCH 实现与 exclude_unset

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

关键在 `exclude_unset=True`：Pydantic 记录了哪些字段被显式传入，只导出这些。于是三种情况分得清清楚楚：

- 没传 `note`：不在 update 里，旧值保留。
- 传 `{"note": null}`：在 update 里且值为 None，字段被清空。
- 传 `{"note": "新备注"}`：更新为新值。

若误用 `exclude_none=True`，第二种情况的清空意图会被吞掉，字段永远清不掉——这是 PATCH 最常见的 bug。
合并用 `model_copy(update=...)` 生成新对象再整体存回，避免直接改原对象影响其他引用；存数据库时则把 update 字典交给 ORM 更新对应列。

### PATCH 模型的字段约束

全可选不等于无约束：`title: str | None = Field(default=None, min_length=1)` 可防止把标题改成空串。但要注意约束只在传了值时生效，传 null 时是否允许由 `| None` 决定。
若某字段不允许清空，就不要写 `| None`，用哨兵默认值区分未传——进阶写法，本节先掌握标准形态。
另外 PATCH 模型与完整模型字段要保持同步，字段增删时两处一起改；可用继承加覆盖或代码生成减少漂移，小项目手动同步并写测试兜底。

### 常见坑

- **PATCH 用 exclude_none**：清空意图被吞，字段清不掉。
- **PATCH 模型照抄完整模型带必填**：客户端被迫传全量，PATCH 名存实亡。
- **PUT 以为是部分更新**：没传字段回默认值，数据被冲掉才发现。
- **直接改原对象字段再存**：引用共享时改一处动全身，用 model_copy 生成新对象。
- **更新不存在资源不处理**：PATCH 应 404，别默默创建出残缺对象。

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

- 待办任务「标记完成」「改标题」用 PATCH，前端与 Agent 工具都只传变更字段。
- 会话设置部分更新（标题、模型选项）同理，避免全量回写覆盖并发修改。
- 若给 Agent 暴露 update 工具，工具参数语义要写明是部分更新，模型才不会把没提的字段传成空值冲掉数据。
- 测试三例必备：单字段更新其余不变、显式 null 清空、PUT 冲旧值，示例已覆盖，可直接搬进项目测试。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/body-updates/

## 总结

- PUT 入参用完整模型：必填字段缺失 422，可选字段没传就回默认值，旧值被冲掉——这是替换语义，不是 bug。
- PATCH 入参用全可选模型：所有字段 `| None = None`，客户端只传要改的。
- **`patch.model_dump(exclude_unset=True)` 只取客户端真正传了的字段**，这是区分「没传」与「传了 null」的唯一可靠办法。

- [ ] 能说清 PUT/PATCH 语义与各自适用场景。
- [ ] 能默写 PATCH 三行核心：全可选模型、exclude_unset、model_copy 合并。
- [ ] 能解释没传与传 null 的区别及 exclude_none 的坑。
- [ ] 运行示例，确认 PATCH 两例、PUT 冲值、PUT 缺字段 422 四处断言通过。
