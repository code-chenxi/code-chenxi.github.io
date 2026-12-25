---
title: "修改响应状态码"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段 2 高级用户指南
seriesOrder: 10
slug: stage2-09-response-change-status-code
summary: "状态码不必写死在装饰器：注入 Response 后按运行时结果改，如新建 201、已存在 200，同一接口两种结局。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 09-response-change-status-code</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/response-change-status-code/（MIT">https://fastapi.tiangolo.com/zh/advanced/response-change-status-code/（MIT</a></small>

许可）

## 本节目标

- 能用 Response 参数改状态码写出 200/201 双状态接口
- 知道改状态码后 response_model 仍过滤转换返回数据
- 知道依赖项里也能设状态码且最后设置的生效

你可能之前已经了解到，你可以设置默认的[响应状态码](https://fastapi.tiangolo.com/zh/tutorial/response-status-code/)。

但在某些情况下，你需要返回一个不同于默认值的状态码。

## 使用场景 { #use-case }

例如，假设你想默认返回一个HTTP状态码为“OK”`200`。

但如果数据不存在，你想创建它，并返回一个HTTP状态码为“CREATED”`201`。

但你仍然希望能够使用`response_model`过滤和转换你返回的数据。

对于这些情况，你可以使用一个`Response`参数。

## 使用 `Response` 参数 { #use-a-response-parameter }

你可以在你的*路径操作函数*中声明一个`Response`类型的参数（就像你可以为cookies和头部做的那样）。

然后你可以在这个*临时*响应对象中设置`status_code`。

```python
from fastapi import FastAPI, Response, status

app = FastAPI()

tasks = {"foo": "Listen to the Bar Fighters"}

@app.put("/get-or-create-task/{task_id}", status_code=200)
def get_or_create_task(task_id: str, response: Response):
    if task_id not in tasks:
        tasks[task_id] = "This didn't exist before"
        response.status_code = status.HTTP_201_CREATED
    return tasks[task_id]
```
然后你可以像平常一样返回任何你需要的对象（一个`dict`、一个数据库模型等）。

如果你声明了一个`response_model`，它仍然会被用来过滤和转换你返回的对象。

**FastAPI**将使用这个*临时*响应来提取状态码（也包括cookies和头部），并将它们放入包含你返回的值的最终响应中，该响应由任何`response_model`过滤。

你也可以在依赖项中声明`Response`参数，并在其中设置状态码。但请注意，最后设置的状态码将会生效。
