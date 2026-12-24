---
title: "查询参数 ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 5
slug: stage1-detail-03-query-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/query-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 03-query-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/query-params/">https://fastapi.tiangolo.com/tutorial/query-params/</a></small>

URL 问号后面的 `?limit=10&offset=0` 就是查询参数。函数参数只要不在路径模板里、又是简单类型，FastAPI 自动把它当查询参数。

## 本节目标

- 能区分路径/查询/请求体参数的判定规则
- 能写可选与必填查询参数并预判 422
- 知道 bool 查询参数的解析范围
- 能为列表接口设计分页查询参数

## 核心要点速览

- **不在路径里的简单类型参数 = 查询参数**：`def list_calls(limit: int = 10)` 对应 `?limit=10`，不用任何装饰器标注。
- **有默认值 = 可选，没默认值 = 必填**：必填查询参数缺失返回 422；`str | None = None` 是可选且可为空的惯用写法。
- **类型同样自动转换**：`?limit=abc` 而 limit: int 时 422；bool 参数接受 true/false/1/0/on/off 等多种写法。
- **路径参数与查询参数可混用**：`/sessions/{session_id}/messages?limit=20`，前者定位资源、后者控制返回方式。
- **查询参数适合过滤、分页、排序**这类「不改变资源身份」的选项；定位某个资源用路径参数。
- **默认值写在函数签名里就是文档默认值**，/docs 会展示，调用方不传就用它。
- **和 Spring 对照**：≈ `@RequestParam`，只是 FastAPI 靠「不在路径里」自动推断，不用逐个标注。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/query-params/)。增补内容单独标注，不与官方混排。

声明的参数不是路径参数时，路径操作函数会把该参数自动解释为“查询”参数。

```python
from fastapi import FastAPI

app = FastAPI()

fake_items_db = [{"item_name": "Foo"}, {"item_name": "Bar"}, {"item_name": "Baz"}]

@app.get("/items/")
async def read_item(skip: int = 0, limit: int = 10):
    return fake_items_db[skip : skip + limit]
```

查询字符串是键值对的集合，这些键值对位于 URL 的 `?` 之后，以 `&` 分隔。

例如，以下 URL 中：

```text
http://127.0.0.1:8000/items/?skip=0&limit=10
```

...查询参数为：

- `skip`：值为 `0`
- `limit`：值为 `10`

这些值都是 URL 的组成部分，因此，它们的类型“本应”是字符串。

但声明 Python 类型（上例中为 `int`）之后，这些值就会转换为声明的类型，并进行类型校验。

所有应用于路径参数的流程也适用于查询参数：

- （显而易见的）编辑器支持
- 数据"解析"
- 数据校验
- 自动文档

### 默认值

查询参数不是路径的固定内容，它可以是可选的，还支持默认值。

上例用 `skip=0` 和 `limit=10` 设定默认值。

访问 URL：

```text
http://127.0.0.1:8000/items/
```

与访问以下地址相同：

```text
http://127.0.0.1:8000/items/?skip=0&limit=10
```

但如果访问：

```text
http://127.0.0.1:8000/items/?skip=20
```

查询参数的值就是：

- `skip=20`：在 URL 中设定的值
- `limit=10`：使用默认值

### 可选参数

同理，把默认值设为 `None` 即可声明可选的查询参数：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
async def read_item(item_id: str, q: str | None = None):
    if q:
        return {"item_id": item_id, "q": q}
    return {"item_id": item_id}
```

本例中，查询参数 `q` 是可选的，默认值为 `None`。

> **提示**
>
> 注意，**FastAPI** 可以识别出 `item_id` 是路径参数，`q` 不是路径参数，而是查询参数。

### 查询参数类型转换

参数还可以声明为 `bool` 类型，FastAPI 会自动转换参数类型：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
async def read_item(item_id: str, q: str | None = None, short: bool = False):
    item = {"item_id": item_id}
    if q:
        item.update({"q": q})
    if not short:
        item.update(
            {"description": "This is an amazing item that has a long description"}
        )
    return item
```

本例中，访问：

```text
http://127.0.0.1:8000/items/foo?short=1
```

或

```text
http://127.0.0.1:8000/items/foo?short=True
```

或

```text
http://127.0.0.1:8000/items/foo?short=true
```

或

```text
http://127.0.0.1:8000/items/foo?short=on
```

或

```text
http://127.0.0.1:8000/items/foo?short=yes
```

或其它任意大小写形式（大写、首字母大写等），函数接收的 `short` 参数都是布尔值 `True`。

`0`、`false`、`off` 和 `no` 等值（包括大小写变体）会转换为 `False`。

如果省略 `short`，**FastAPI** 会使用它的默认值，本例中为 `False`。

空值（`?short=`）或无法识别的值（例如 `?short=maybe`）会导致 `422` 校验错误。

### 多个路径和查询参数

**FastAPI** 可以识别同时声明的多个路径参数和查询参数。

而且声明这些参数的顺序并不重要。

FastAPI 通过参数名进行检测：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/users/{user_id}/items/{item_id}")
async def read_user_item(
    user_id: int, item_id: str, q: str | None = None, short: bool = False
):
    item = {"item_id": item_id, "owner_id": user_id}
    if q:
        item.update({"q": q})
    if not short:
        item.update(
            {"description": "This is an amazing item that has a long description"}
        )
    return item
```

### 必选查询参数

为不是路径参数的参数声明默认值（至此，仅有查询参数），该参数就不是必选的了。

如果只想把参数设为可选，但又不想指定参数的值，则要把默认值设为 `None`。

如果要把查询参数设置为必选，就不要声明默认值：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
async def read_user_item(item_id: str, needy: str):
    item = {"item_id": item_id, "needy": needy}
    return item
```

这里的查询参数 `needy` 是类型为 `str` 的必选查询参数。

在浏览器中打开如下 URL：

```text
http://127.0.0.1:8000/items/foo-item
```

...因为没有添加必选参数 `needy`，返回的响应中会显示如下错误信息：

```json
{
  "detail": [
    {
      "type": "missing",
      "loc": [
        "query",
        "needy"
      ],
      "msg": "Field required",
      "input": null
    }
  ]
}
```

`needy` 是必选参数，因此要在 URL 中设置值：

```text
http://127.0.0.1:8000/items/foo-item?needy=sooooneedy
```

...这样就正常了：

```json
{
    "item_id": "foo-item",
    "needy": "sooooneedy"
}
```

当然，把一些参数定义为必选，为另一些参数设置默认值，再把其它参数定义为可选，这些操作都是可以的：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/items/{item_id}")
async def read_user_item(
    item_id: str, needy: str, skip: int = 0, limit: int | None = None
):
    item = {"item_id": item_id, "needy": needy, "skip": skip, "limit": limit}
    return item
```

本例中有 3 个查询参数：

- `needy`，必选的 `str` 类型参数
- `skip`，默认值为 `0` 的 `int` 类型参数
- `limit`，可选的 `int` 类型参数

> **提示**
>
> 还可以像在[路径参数](https://fastapi.tiangolo.com/zh/tutorial/path-params/#predefined-values)中那样使用 `Enum`。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.get(&quot;/sessions/{session_id}/messages&quot;)<br>
def list_messages(session_id: int, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">limit: int = 10</span>, <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">keyword: str | None = None</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;session_id&quot;: session_id, &quot;limit&quot;: limit, &quot;keyword&quot;: keyword}<br>
# GET /sessions/3/messages<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">?limit=5&amp;keyword=calc</span>
</div>

## 项目对照（agent-starter）（增补）

- 给 Agent 加调用历史列表时，`GET /calls?limit=20&tool=calc` 的 limit/tool 就是查询参数。
- 分页三件套 limit/offset 或 page/size 是查询参数的经典场景，默认值给合理上限防止一次拉爆。
- 调试开关如 `?debug=true` 也放查询参数，但别把密钥放 URL 里（会进日志）。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 参数有默认值和没默认值，调用方不传时分别怎样？
   <details><summary>看答案</summary>
   有默认值用默认值继续；没默认值是必填，缺失返回 422。
   </details>
2. `?verbose=1` 而 verbose: bool，结果是？
   <details><summary>看答案</summary>
   True；bool 解析接受 1/true/on/yes 等。
   </details>
3. 过滤条件该放路径还是查询？
   <details><summary>看答案</summary>
   查询参数；路径用于定位资源本身。
   </details>

## 总结

- **不在路径里的简单类型参数 = 查询参数**：`def list_calls(limit: int = 10)` 对应 `?limit=10`，不用任何装饰器标注。
- **有默认值 = 可选，没默认值 = 必填**：必填查询参数缺失返回 422。
- **类型同样自动转换**：`?limit=abc` 而 limit: int 时 422。

- [ ] 能区分路径/查询/请求体参数的判定规则
- [ ] 能写可选与必填查询参数并预判 422
- [ ] 知道 bool 查询参数的解析范围
- [ ] 能为列表接口设计分页查询参数
