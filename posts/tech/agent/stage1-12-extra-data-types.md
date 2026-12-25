---
title: "额外数据类型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 12
slug: stage1-12-extra-data-types
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/extra-data-types/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 12-extra-data-types</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/extra-data-types/">https://fastapi.tiangolo.com/tutorial/extra-data-types/</a></small>

## 本节目标

- 能用 `UUID`/`datetime`/`date`/`time`/`timedelta` 声明参数
- 知道这些类型在请求与响应中的表示形式
- 知道 `Decimal`、`bytes`、`frozenset` 也可作类型声明
- 会在函数里对 `datetime` 与 `timedelta` 做日期运算

<details>
<summary>核心要点速览</summary>

- **`UUID` 字段**：校验 UUID 格式并转 UUID 对象，做资源 id 比 str 严谨；传非法串 422。
- **`datetime` / `date` / `time`**：接受 ISO 8601 字符串（如 2026-12-18T10:00:00），转成时间对象，返回时自动转回 ISO 字符串。
- **`timedelta`**：接受秒数或 ISO 8601 时长（如 PT1H30M），适合超时、有效期字段。
- **`Decimal`**：金额类字段用它避免 float 精度问题，JSON 里以数字或字符串传输。
- **`bytes`**：JSON 里以字符串传入转 bytes；二进制大文件别走 JSON，走文件上传（第22节）。
- **`frozenset` / `set`**：集合字段去重（第10节）；**`Path`** 类型可表示文件路径（注意与 fastapi.Path 撞名，导入时改名）。
- **这些类型在路径/查询/请求体/响应里通用**，规则一致，学会一处处处可用。

</details>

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

## 其他数据类型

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

## 例子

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

## 总结

- **`UUID` 字段**：校验 UUID 格式并转 UUID 对象，做资源 id 比 str 严谨。
- **`datetime` / `date` / `time`**：接受 ISO 8601 字符串（如 2026-12-18T10:00:00），转成时间对象，返回时自动转回 ISO 字符串。
- **`timedelta`**：接受秒数或 ISO 8601 时长（如 PT1H30M），适合超时、有效期字段。

- [ ] 能用 UUID/datetime/timedelta 声明字段
- [ ] 知道金额用 Decimal 的原因
- [ ] 知道这些类型跨参数位置通用
