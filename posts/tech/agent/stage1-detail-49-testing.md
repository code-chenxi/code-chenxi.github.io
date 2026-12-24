---
title: "测试：用 TestClient 锁住接口行为 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 51
slug: stage1-detail-49-testing
summary: "TestClient 在进程内直接调 ASGI 应用，不用起服务器、不用占端口，请求响应和真 HTTP 一致。接口测试就靠它加 pytest 断言。项目已有 tests/test_app.py 在用这套。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 49-testing</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/testing/">https://fastapi.tiangolo.com/tutorial/testing/</a></small>

`TestClient` 在进程内直接调 ASGI 应用，不用起服务器、不用占端口，请求响应和真 HTTP 一致。接口测试就靠它加 pytest 断言。 项目已有 `tests/test_app.py` 在用这套。本节把写法系统化：测什么、怎么组织、外部依赖怎么隔离。

## 本节目标

- 能用 TestClient 写接口测试
- 能断言状态码与响应体
- 知道依赖覆盖隔离外部服务

## 核心要点速览

- **TestClient 免起服务**：`client = TestClient(app)` 后 `client.get/post` 直接发请求，返回带 `status_code`、`json()`、`headers` 的响应对象。
- **断言状态码加响应体**：只测 200 不够：响应 JSON 的关键字段、错误时的 detail、响应头都要断言，行为才算锁住。
- **错误路径同样要测**：422 校验失败、401 未认证、404 不存在——错误分支是最容易在重构时被改坏的。
- **pytest 组织用例**：函数名 `test_*` 自动发现；`@pytest.mark.parametrize` 把多组输入压成一个用例；fixture 共享 client 与测试数据。
- **外部依赖要隔离**：调真实模型 API 的代码在测试里 mock 掉（monkeypatch 或依赖覆盖），测试不花钱、不 flaky、不依赖网络。
- **测试数据库独立**：用内存 SQLite 或临时库，`app.dependency_overrides[get_db]` 换掉真库依赖（进阶 25 节细讲），测完即弃。
- **raise_server_exceptions**：默认 True：服务端未捕获异常直接在测试里抛出方便定位；想断言 500 响应时设 False。
- **流式与后台任务可测**：流式响应读全文按行断言（43 节）；后台任务在 TestClient 下会执行完再返回，可直接断言副作用（45 节）。

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/testing/)。增补内容单独标注，不与官方混排。

感谢 [Starlette](https://starlette.dev/testclient/)，测试**FastAPI** 应用轻松又愉快。

它基于 [HTTPX](https://www.python-httpx.org)，而HTTPX又是基于Requests设计的，所以很相似且易懂。

有了它，你可以直接与**FastAPI**一起使用 [pytest](https://docs.pytest.org/)。

### 使用 `TestClient`

> **注意**
>
> 要使用 `TestClient`，先要安装 [`httpx`](https://www.python-httpx.org)。
>
> 将它添加到你的项目中：
>
> ```console
> $ uv add httpx
> ```

导入 `TestClient`。

通过传入你的**FastAPI**应用创建一个 `TestClient` 。

创建名字以 `test_` 开头的函数（这是标准的 `pytest` 约定）。

像使用 `httpx` 那样使用 `TestClient` 对象。

为你需要检查的地方用标准的Python表达式写个简单的 `assert` 语句（重申，标准的`pytest`）。

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient

app = FastAPI()

@app.get("/")
async def read_main():
    return {"msg": "Hello World"}

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"msg": "Hello World"}
```

> **提示**
>
> 注意测试函数是普通的 `def`，不是 `async def`。
>
> 还有client的调用也是普通的调用，不是用 `await`。
>
> 这让你可以直接使用 `pytest` 而不会遇到麻烦。

> **技术细节**
>
> 你也可以用 `from starlette.testclient import TestClient`。
>
> **FastAPI** 提供了和 `starlette.testclient` 一样的 `fastapi.testclient`，只是为了方便开发者。但它直接来自Starlette。

> **提示**
>
> 除了发送请求之外，如果你还想测试时在FastAPI应用中调用 `async` 函数（例如异步数据库函数）， 可以在高级教程中看下[异步测试](https://fastapi.tiangolo.com/zh/advanced/async-tests/)。

### 分离测试

在实际应用中，你可能会把你的测试放在另一个文件里。

你的**FastAPI**应用程序也可能由一些文件/模块组成等等。

#### **FastAPI** app 文件

假设你有一个像[更大的应用](https://fastapi.tiangolo.com/zh/tutorial/bigger-applications/)中所描述的文件结构:

```text
.
├── app
│   ├── __init__.py
│   └── main.py
```

在 `main.py` 文件中你有一个 **FastAPI** app:

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def read_main():
    return {"msg": "Hello World"}
```

#### 测试文件

然后你会有一个包含测试的文件 `test_main.py` 。它可以位于同一个 Python 包中（一样是目录，但有个 `__init__.py` 文件）：

```text
.
├── app
│   ├── __init__.py
│   ├── main.py
│   └── test_main.py
```

因为这文件在同一个包中，所以你可以通过相对导入从 `main` 模块（`main.py`）导入`app`对象：

```python
from fastapi.testclient import TestClient

from .main import app

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"msg": "Hello World"}
```

...然后测试代码和之前一样的。

### 测试：扩展示例

现在让我们扩展这个例子，并添加更多细节，看下如何测试不同部分。

#### 扩展后的 **FastAPI** app 文件

让我们继续之前的文件结构：

```text
.
├── app
│   ├── __init__.py
│   ├── main.py
│   └── test_main.py
```

假设现在包含**FastAPI** app的文件 `main.py` 有些其他**路径操作**。

有个 `GET` 操作可能返回一个错误。

有个 `POST` 操作可能返回多个错误。

两个*路径操作* 都需要一个`X-Token` 头。

```python
from typing import Annotated

from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel

fake_secret_token = "coneofsilence"

fake_db = {
    "foo": {"id": "foo", "title": "Foo", "description": "There goes my hero"},
    "bar": {"id": "bar", "title": "Bar", "description": "The bartenders"},
}

app = FastAPI()

class Item(BaseModel):
    id: str
    title: str
    description: str | None = None

@app.get("/items/{item_id}", response_model=Item)
async def read_main(item_id: str, x_token: Annotated[str, Header()]):
    if x_token != fake_secret_token:
        raise HTTPException(status_code=400, detail="Invalid X-Token header")
    if item_id not in fake_db:
        raise HTTPException(status_code=404, detail="Item not found")
    return fake_db[item_id]

@app.post("/items/")
async def create_item(item: Item, x_token: Annotated[str, Header()]) -> Item:
    if x_token != fake_secret_token:
        raise HTTPException(status_code=400, detail="Invalid X-Token header")
    if item.id in fake_db:
        raise HTTPException(status_code=409, detail="Item already exists")
    fake_db[item.id] = item.model_dump()
    return item
```

#### 扩展后的测试文件

然后你可以使用扩展后的测试更新`test_main.py`：

```python
from fastapi.testclient import TestClient

from .main import app

client = TestClient(app)

def test_read_item():
    response = client.get("/items/foo", headers={"X-Token": "coneofsilence"})
    assert response.status_code == 200
    assert response.json() == {
        "id": "foo",
        "title": "Foo",
        "description": "There goes my hero",
    }

def test_read_item_bad_token():
    response = client.get("/items/foo", headers={"X-Token": "hailhydra"})
    assert response.status_code == 400
    assert response.json() == {"detail": "Invalid X-Token header"}

def test_read_nonexistent_item():
    response = client.get("/items/baz", headers={"X-Token": "coneofsilence"})
    assert response.status_code == 404
    assert response.json() == {"detail": "Item not found"}

def test_create_item():
    response = client.post(
        "/items/",
        headers={"X-Token": "coneofsilence"},
        json={"id": "foobar", "title": "Foo Bar", "description": "The Foo Barters"},
    )
    assert response.status_code == 200
    assert response.json() == {
        "id": "foobar",
        "title": "Foo Bar",
        "description": "The Foo Barters",
    }

def test_create_item_bad_token():
    response = client.post(
        "/items/",
        headers={"X-Token": "hailhydra"},
        json={"id": "bazz", "title": "Bazz", "description": "Drop the bazz"},
    )
    assert response.status_code == 400
    assert response.json() == {"detail": "Invalid X-Token header"}

def test_create_existing_item():
    response = client.post(
        "/items/",
        headers={"X-Token": "coneofsilence"},
        json={
            "id": "foo",
            "title": "The Foo ID Stealers",
            "description": "There goes my stealer",
        },
    )
    assert response.status_code == 409
    assert response.json() == {"detail": "Item already exists"}
```

每当你需要客户端在请求中传递信息，但你不知道如何传递时，你可以通过搜索（谷歌）如何用 `httpx` 做，或者是用 `requests` 做，毕竟HTTPX的设计是基于Requests的设计的。

接着只需在测试中同样操作。

示例：

- 传一个*路径* 或*查询* 参数，添加到URL上。
- 传一个JSON体，传一个Python对象(例如一个`dict`)到参数 `json`。
- 如果你需要发送 *Form Data* 而不是 JSON，使用 `data` 参数。
- 要发送 *headers*，传 `dict` 给 `headers` 参数。
- 对于 *cookies*，传 `dict` 给 `cookies` 参数。

关于如何传数据给后端的更多信息（使用 `httpx` 或 `TestClient`），请查阅 [HTTPX 文档](https://www.python-httpx.org)。

> **注意**
>
> 注意 `TestClient` 接收可以被转化为JSON的数据，而不是Pydantic模型。
>
> 如果你在测试中有一个Pydantic模型，并且你想在测试时发送它的数据给应用，你可以使用在[JSON 兼容编码器](https://fastapi.tiangolo.com/zh/tutorial/encoder/)介绍的`jsonable_encoder` 。

### 运行起来

之后，你只需要安装 `pytest`。

将它添加到你的项目中：

```console
$ uv add pytest

---> 100%
```

它会自动检测文件和测试，执行测试，然后向你报告结果。

执行测试：

```console
$ uv run pytest

================ test session starts ================
platform linux -- Python 3.6.9, pytest-5.3.5, py-1.8.1, pluggy-0.13.1
rootdir: /home/user/code/superawesome-cli/app
plugins: forked-1.1.3, xdist-1.31.0, cov-2.8.1
collected 6 items

---> 100%

test_main.py <span style="color: green; white-space: pre;">......                            [100%]</span>

<span style="color: green;">================= 1 passed in 0.03s =================</span>
```

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi.testclient import TestClient<br>
from app import app<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">client = TestClient(app)</span><br>
<br>
def test_health():<br>
&nbsp;&nbsp;&nbsp;&nbsp;r = client.get(&quot;/health&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;assert r.status_code == 200<br>
&nbsp;&nbsp;&nbsp;&nbsp;assert r.json()[&quot;mode&quot;] == &quot;mock&quot;<br>
<br>
def test_agent_calc():<br>
&nbsp;&nbsp;&nbsp;&nbsp;r = client.post(&quot;/agent&quot;, json={&quot;text&quot;: &quot;calc 12*8+5&quot;})<br>
&nbsp;&nbsp;&nbsp;&nbsp;assert r.status_code == 200<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">assert r.json()[&quot;result&quot;] == &quot;101&quot;</span><br>
<br>
def test_empty_text_rejected():<br>
&nbsp;&nbsp;&nbsp;&nbsp;r = client.post(&quot;/agent&quot;, json={&quot;text&quot;: &quot;   &quot;})<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">assert r.status_code == 422</span>
</div>

## 项目对照（agent-starter）（增补）

agent-starter 测试演进路线：现有 test_app.py 锁住 mock Agent 行为；加认证（38 节）补 401/登录用例；
加落库（41 节）用 dependency_overrides 换内存库测 CRUD；加流式（43 节）按行解析断言事件序列；接真实模型时 mock 模型层，保留一组手动冒烟用例验证真接口。每周任务的验收标准里写明新增用例，推送前全量绿灯。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 一个接口至少配哪三类用例？
2. 隔离数据库用什么机制？
3. 断言粒度怎么把握？

<details><summary>答案</summary>

1. 正常、校验失败、业务错误。
2. dependency_overrides 把 get_db 换成测试库。
3. 状态码加关键字段，不逐字锁死含随机值的整包。

</details>

## 总结

- **TestClient 免起服务**：`client = TestClient(app)` 后 `client.get/post` 直接发请求，返回带 `status_code`、`json()`、`headers` 的响应对象。
- **断言状态码加响应体**：只测 200 不够：响应 JSON 的关键字段、错误时的 detail、响应头都要断言，行为才算锁住。
- **错误路径同样要测**：422 校验失败、401 未认证、404 不存在——错误分支是最容易在重构时被改坏的。
