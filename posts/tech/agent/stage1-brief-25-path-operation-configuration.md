---
title: "路径操作配置"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 27
slug: stage1-brief-25-path-operation-configuration
summary: "装饰器参数决定接口在 OpenAPI 文档里的样子：分组、标题、说明、弃用、是否展示，配置与实现同处一地，文档永不脱节。tags=[\"tasks\"]：文档里按组折叠，接口多了靠它找；一个接口可挂多个 tag。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 25-path-operation-configuration</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/path-operation-configuration/">https://fastapi.tiangolo.com/tutorial/path-operation-configuration/</a></small>

**装饰器参数决定接口在 OpenAPI 文档里的样子：分组、标题、说明、弃用、是否展示**，配置与实现同处一地，文档永不脱节。

## 本节目标

- 会用 tags/summary/description/response_description 写可读的接口文档。
- 理解 deprecated 与 include_in_schema 的作用与边界。
- 知道 operation_id 对生成客户端的意义。

## 核心要点速览

- `tags=["tasks"]`：文档里按组折叠，接口多了靠它找；一个接口可挂多个 tag。
- `summary` 是短标题，`description` 是长说明；不写 summary 时默认由函数名生成，往往是英文蛇形，不好看。
- 函数 docstring 会自动成为 description；显式写了 `description=` 时以显式为准，二选一别两处维护。
- `response_description` 说明成功响应是什么，与 `response_model` 的结构说明互补。
- `deprecated=True`：文档标灰提示弃用，**接口仍可调用**，迁移期给调用方留缓冲。
- `include_in_schema=False`：接口存在但不进文档，内部/调试接口常用；注意它只是不展示，不是鉴权。
- `operation_id`：生成客户端代码时的方法名，默认自动生成，跨语言对接时显式指定更稳。
- 这些配置只影响文档与生成代码，不改变接口行为；改配置不用改实现。
- 文档质量就是对接效率：summary 写人话、description 写清边界与错误情况，比事后补 wiki 可靠。

## 分段学

### 看图学示例

```python
@app.get("/tasks/{task_id}", response_model=TaskOut, tags=["tasks"],
         summary="按 id 查任务",
         description="返回单个任务详情，不存在时 404。",
         response_description="查到的任务对象")
def get_task(task_id: int):
    return {"id": task_id, "title": "写周报"}

@app.get("/old-tasks", deprecated=True, summary="旧版列表（已弃用）")
def old_tasks():
    return []
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.get(&quot;/tasks/{task_id}&quot;, response_model=TaskOut, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">tags=[&quot;tasks&quot;]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">summary=&quot;按 id 查任务&quot;</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;description=&quot;返回单个任务详情，不存在时 404。&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;response_description=&quot;查到的任务对象&quot;)<br>
def get_task(task_id: int):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;id&quot;: task_id, &quot;title&quot;: &quot;写周报&quot;}<br>
<br>
@app.get(&quot;/old-tasks&quot;, <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">deprecated=True</span>, summary=&quot;旧版列表（已弃用）&quot;)<br>
def old_tasks():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return []
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">tags=[&quot;tasks&quot;]</b>：接口在 /docs 里按 tags 分组，找接口不靠翻。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">summary</b>：一行摘要显示在 /docs 列表，description 是展开后的详情。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">deprecated=True</b>：旧接口标弃用，文档里划线提示，但还能调。</span></div></div>
</div>

### 官方示意图

![tags 在文档中的分组](/post-images/fastapi-official/25-path-operation-configuration-image01.png)

<small>图：tags 在文档中的分组。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-operation-configuration/](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)</small>

![docstring 描述在文档中的展示](/post-images/fastapi-official/25-path-operation-configuration-image02.png)

<small>图：docstring 描述在文档中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-operation-configuration/](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)</small>

![response_description 的展示](/post-images/fastapi-official/25-path-operation-configuration-image03.png)

<small>图：response_description 的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-operation-configuration/](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)</small>

![deprecated 标记](/post-images/fastapi-official/25-path-operation-configuration-image04.png)

<small>图：deprecated 标记。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-operation-configuration/](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)</small>

![deprecated 与正常接口对比](/post-images/fastapi-official/25-path-operation-configuration-image05.png)

<small>图：deprecated 与正常接口对比。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/path-operation-configuration/](https://fastapi.tiangolo.com/tutorial/path-operation-configuration/)</small>

## 项目对照（agent-starter）

- 给 `/health`、`/agent` 加 tags 与中文 summary，`/docs` 页面立刻可读，演示时不用口头解释。
- 将来接口分组：agent、tools、sessions、admin 各一 tag；内部调试接口 `include_in_schema=False` 并另加鉴权。
- 旧版接口迁移时先标 deprecated 给调用方缓冲期，而不是直接删。
- 类比 Spring：Swagger 注解 `@Operation/@Tag` 就是这组参数，FastAPI 把它们收进装饰器。

## 一问一答

1. summary 与 description 分工是什么？
2. `deprecated=True` 后接口还能调用吗？
3. `include_in_schema=False` 能当安全措施吗？

<details><summary>答案</summary>

1. summary 是列表里的短标题，description 是展开后的长说明。
2. 能，只是文档标灰提示迁移，行为不变。
3. 不能，只是不进文档，知道路径的人照样能调，鉴权要另做。

</details>

## 总结

- `tags=["tasks"]`：文档里按组折叠，接口多了靠它找。
- `summary` 是短标题，`description` 是长说明。
- 函数 docstring 会自动成为 description。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/path-operation-configuration/
应用级标题、版本、文档地址等元数据在 46-metadata 节。
