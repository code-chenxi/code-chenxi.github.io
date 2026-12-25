---
title: "表单与文件"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 23
slug: stage1-23-request-forms-and-files
summary: "会写普通字段与文件同传的接口，声明与发送都正确。理解一个请求一种编码的约束，知道复杂元数据的替代方案。知道凭证不该放表单字段，正式鉴权走请求头。纯表单是 urlencoded 编码，纯文件是 multipart 编码。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 23-request-forms-and-files</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-forms-and-files/">https://fastapi.tiangolo.com/tutorial/request-forms-and-files/</a></small>

## 本节目标

- 会在同一接口用 `File` 与 `Form` 接收文件和表单字段
- 知道文件与表单字段以 `multipart/form-data` 上传
- 知道不能同时声明接收 JSON 的请求体字段
- 会区分 `bytes` 与 `UploadFile` 两种文件声明

<details>
<summary>核心要点速览</summary>

- 只要请求里有文件，整个请求就是 multipart，普通字段也随之变成表单字段，声明必须写 `Form()`。
- 典型组合：标题 + token + 文件；或相册名 + 多张照片（`list[UploadFile]`）。
- **不能同时收 JSON 请求体**：一个请求只有一种编码，结构化元数据要么拆成表单字段，要么把 JSON 序列化成一个字符串字段再解析（下策）。
- 普通字段校验照常：`Form(min_length=1)`、类型转换、默认值都可用，失败 422。
- 客户端发送：TestClient/httpx 用 `data=` 放普通字段、`files=` 放文件，库自动拼 multipart 与边界符。
- 缺文件或缺必填字段都 422，哪部分缺就报哪部分，排查先看 detail 里的字段名。
- 字段顺序不重要，靠字段名匹配；同名多文件靠重复字段名。
- token 这类敏感字段放表单只是演示，正式鉴权应放请求头（34 节安全总览），别把凭证塞进请求体到处留痕。
- 依赖仍是 python-multipart，与纯表单、纯文件同一套解析。

</details>

FastAPI 支持同时使用 `File` 和 `Form` 定义文件和表单字段。

> **注意**
>
> 接收上传的文件和/或表单数据，首先安装 [`python-multipart`](https://github.com/Kludex/python-multipart)。
>
> 将它添加到你的项目中：
>
> ```console
> $ uv add python-multipart
> ```

## 导入 `File` 与 `Form`

```python
from typing import Annotated

from fastapi import FastAPI, File, Form, UploadFile

app = FastAPI()

@app.post("/files/")
async def create_file(
    file: Annotated[bytes, File()],
    fileb: Annotated[UploadFile, File()],
    token: Annotated[str, Form()],
):
    return {
        "file_size": len(file),
        "token": token,
        "fileb_content_type": fileb.content_type,
    }
```

## 定义 `File` 与 `Form` 参数

创建文件和表单参数的方式与 `Body` 和 `Query` 一样：

```python
from typing import Annotated

from fastapi import FastAPI, File, Form, UploadFile

app = FastAPI()

@app.post("/files/")
async def create_file(
    file: Annotated[bytes, File()],
    fileb: Annotated[UploadFile, File()],
    token: Annotated[str, Form()],
):
    return {
        "file_size": len(file),
        "token": token,
        "fileb_content_type": fileb.content_type,
    }
```

文件和表单字段作为表单数据上传与接收。

并且你可以将部分文件声明为 `bytes`，将部分文件声明为 `UploadFile`。

> **警告**
>
> 可在一个*路径操作*中声明多个 `File` 与 `Form` 参数，但不能同时声明要接收 JSON 的 `Body` 字段。因为此时请求体的编码为 `multipart/form-data`，不是 `application/json`。
>
> 这不是 **FastAPI** 的问题，而是 HTTP 协议的规定。

## 小结

在同一个请求中接收数据和文件时，应同时使用 `File` 和 `Form`。

## 总结

- 只要请求里有文件，整个请求就是 multipart，普通字段也随之变成表单字段，声明必须写 `Form()`。
- 典型组合：标题 + token + 文件。
- **不能同时收 JSON 请求体**：一个请求只有一种编码，结构化元数据要么拆成表单字段，要么把 JSON 序列化成一个字符串字段再解析（下策）。

- [ ] 能写出字段 + 文件同传接口并用 data=/files= 正确发送。
- [ ] 能说清为什么不能混 JSON，以及两种替代方案的取舍。
- [ ] 知道 token 正式应放请求头而非表单。
- [ ] 运行示例，确认文档上传、相册多文件、缺文件 422 三处断言通过。
