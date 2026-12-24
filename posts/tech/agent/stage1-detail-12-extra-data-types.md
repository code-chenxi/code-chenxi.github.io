---
title: "额外数据类型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 14
slug: stage1-detail-12-extra-data-types
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/extra-data-types/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 12-extra-data-types</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/extra-data-types/">https://fastapi.tiangolo.com/tutorial/extra-data-types/</a></small>

除了 str/int/float，字段还能直接标 UUID、datetime、date、timedelta、Decimal 等类型，解析与序列化全自动，非法格式 422。

## 本节目标

- 能用 UUID/datetime/timedelta 声明字段
- 知道金额用 Decimal 的原因
- 知道这些类型跨参数位置通用

## 核心要点速览

- **`UUID` 字段**：校验 UUID 格式并转 UUID 对象，做资源 id 比 str 严谨；传非法串 422。
- **`datetime` / `date` / `time`**：接受 ISO 8601 字符串（如 2026-12-18T10:00:00），转成时间对象，返回时自动转回 ISO 字符串。
- **`timedelta`**：接受秒数或 ISO 8601 时长（如 PT1H30M），适合超时、有效期字段。
- **`Decimal`**：金额类字段用它避免 float 精度问题，JSON 里以数字或字符串传输。
- **`bytes`**：JSON 里以字符串传入转 bytes；二进制大文件别走 JSON，走文件上传（第22节）。
- **`frozenset` / `set`**：集合字段去重（第10节）；**`Path`** 类型可表示文件路径（注意与 fastapi.Path 撞名，导入时改名）。
- **这些类型在路径/查询/请求体/响应里通用**，规则一致，学会一处处处可用。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/extra-data-types/)。增补内容单独标注，不与官方混排。

到目前为止，你一直在使用常见的数据类型，如:

- `int`
- `float`
- `str`
- `bool`

但是你也可以使用更复杂的数据类型。

你仍然会拥有现在已经看到的相同的特性:

- 很棒的编辑器支持。
- 传入请求的数据转换。
- 响应数据转换。
- 数据验证。
- 自动注解和文档。

### 其他数据类型

下面是一些你可以使用的其他数据类型:

- `UUID`:
  - 一种标准的 "通用唯一标识符" ，在许多数据库和系统中用作ID。
  - 在请求和响应中将以 `str` 表示。
- `datetime.datetime`:
  - 一个 Python `datetime.datetime`.
  - 在请求和响应中将表示为 ISO 8601 格式的 `str` ，比如: `2008-09-15T15:53:00+05:00`.
- `datetime.date`:
  - Python `datetime.date`.
  - 在请求和响应中将表示为 ISO 8601 格式的 `str` ，比如: `2008-09-15`.
- `datetime.time`:
  - 一个 Python `datetime.time`.
  - 在请求和响应中将表示为 ISO 8601 格式的 `str` ，比如: `14:23:55.003`.
- `datetime.timedelta`:
  - 一个 Python `datetime.timedelta`.
  - 在请求和响应中将表示为 `float` 代表总秒数。
  - Pydantic 也允许将其表示为 "ISO 8601 时间差异编码", [查看文档了解更多信息](https://pydantic.dev/docs/validation/latest/concepts/serialization/#custom-serializers)。
- `frozenset`:
  - 在请求和响应中，作为 `set` 对待：
    - 在请求中，列表将被读取，消除重复，并将其转换为一个 `set`。
    - 在响应中 `set` 将被转换为 `list` 。
    - 产生的模式将指定那些 `set` 的值是唯一的 (使用 JSON Schema 的 `uniqueItems`)。
- `bytes`:
  - 标准的 Python `bytes`。
  - 在请求和响应中被当作 `str` 处理。
  - 生成的模式将指定这个 `str` 是 `binary` "格式"。
- `Decimal`:
  - 标准的 Python `Decimal`。
  - 在请求和响应中被当做 `float` 一样处理。
- 你可以在这里检查所有有效的 Pydantic 数据类型: [Pydantic 数据类型](https://pydantic.dev/docs/validation/latest/concepts/types/)。

### 例子

下面是一个*路径操作*的示例，其中的参数使用了上面的一些类型。

```python
from datetime import datetime, time, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Body, FastAPI

app = FastAPI()

@app.put("/items/{item_id}")
async def read_items(
    item_id: UUID,
    start_datetime: Annotated[datetime, Body()],
    end_datetime: Annotated[datetime, Body()],
    process_after: Annotated[timedelta, Body()],
    repeat_at: Annotated[time | None, Body()] = None,
):
    start_process = start_datetime + process_after
    duration = end_datetime - start_process
    return {
        "item_id": item_id,
        "start_datetime": start_datetime,
        "end_datetime": end_datetime,
        "process_after": process_after,
        "repeat_at": repeat_at,
        "start_process": start_process,
        "duration": duration,
    }
```

注意，函数内的参数有原生的数据类型，你可以，例如，执行正常的日期操作，如:

```python
from datetime import datetime, time, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Body, FastAPI

app = FastAPI()

@app.put("/items/{item_id}")
async def read_items(
    item_id: UUID,
    start_datetime: Annotated[datetime, Body()],
    end_datetime: Annotated[datetime, Body()],
    process_after: Annotated[timedelta, Body()],
    repeat_at: Annotated[time | None, Body()] = None,
):
    start_process = start_datetime + process_after
    duration = end_datetime - start_process
    return {
        "item_id": item_id,
        "start_datetime": start_datetime,
        "end_datetime": end_datetime,
        "process_after": process_after,
        "repeat_at": repeat_at,
        "start_process": start_process,
        "duration": duration,
    }
```

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from datetime import datetime, timedelta<br>
from uuid import UUID<br>
from pydantic import BaseModel<br>
<br>
class CallRecord(BaseModel):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">call_id: UUID</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">started_at: datetime</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">timeout: timedelta = timedelta(seconds=30)</span><br>
<br>
@app.post(&quot;/calls&quot;)<br>
def create(rec: CallRecord):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;call_id&quot;: str(rec.call_id), &quot;started_at&quot;: <span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">rec.started_at.isoformat()</span>}
</div>

## 项目对照（agent-starter）（增补）

- 调用记录 id 用 UUID、开始时间用 datetime、LLM 超时用 timedelta，都是这一节的直接应用。
- 会话过期时间、token 有效期用 timedelta 表达，比裸 int 秒数自带单位、不易误读。
- 以后算费用/额度用 Decimal，避免 float 的 0.1+0.2 精度坑。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. datetime 字段传什么格式？
   <details><summary>看答案</summary>
   ISO 8601 字符串，如 2026-12-18T10:00:00，非法格式 422。
   </details>
2. 金额为什么用 Decimal 不用 float？
   <details><summary>看答案</summary>
   float 二进制浮点有精度误差，Decimal 十进制精确。
   </details>
3. timedelta 能传哪些写法？
   <details><summary>看答案</summary>
   秒数数字或 ISO 8601 时长字符串如 PT1H30M。
   </details>

## 总结

- **`UUID` 字段**：校验 UUID 格式并转 UUID 对象，做资源 id 比 str 严谨。
- **`datetime` / `date` / `time`**：接受 ISO 8601 字符串（如 2026-12-18T10:00:00），转成时间对象，返回时自动转回 ISO 字符串。
- **`timedelta`**：接受秒数或 ISO 8601 时长（如 PT1H30M），适合超时、有效期字段。

- [ ] 能用 UUID/datetime/timedelta 声明字段
- [ ] 知道金额用 Decimal 的原因
- [ ] 知道这些类型跨参数位置通用
