---
title: "额外模型⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 20
slug: stage1-detail-18-extra-models
summary: "能说清为什么一个资源要拆入参、出参、存库三个模型。会用继承组织模型族，会用 Union 表达二选一响应。理解 response_model 的过滤是安全边界，并能落到 agent-starter。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 18-extra-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/extra-models/">https://fastapi.tiangolo.com/tutorial/extra-models/</a></small>

## 本节目标

- 能说清为什么一个资源要拆入参、出参、存库三个模型。
- 会用继承组织模型族，会用 Union 表达二选一响应。
- 理解 `response_model` 的过滤是安全边界，并能落到 agent-starter。

<details>
<summary>核心要点速览</summary>

- **入参、出参、存库三模型分离**：`UserIn`（含 `password`）、`UserOut`（无密码）、`UserInDB`（含 `hashed_password`），不要一个模型走天下。
- **继承消重复**：公共字段放 `UserBase`，子类只加差异字段；改公共字段只改一处。
- **`response_model=UserOut` 会过滤**：函数就算返回了带 `hashed_password` 的对象，对外也只剩 `UserOut` 的字段，多余字段被丢弃、缺失字段按模型补默认值或报错。
- **明文密码只在入参出现一次**：立刻哈希后丢弃，日志、响应、数据库里都不该再有明文。
- **Union 响应**：`response_model=Union[Cat, Dog]` 表示二选一，FastAPI 按字段匹配选模型；带 `Literal` 判别字段（如 `pet_type`）时匹配最稳。
- **列表响应**：`response_model=list[UserOut]`，逐项过滤，写法与单对象一致。
- 返回字典或模型对象都可以，过滤逻辑相同；**过滤是安全边界，不是装饰**，别指望前端自己藏字段。
- `response_model` 同时决定 OpenAPI 文档里展示的响应结构，文档与实际返回不会脱节。
- 出参模型里没声明的字段永远出不去；想新增对外字段，必须先加进出参模型，这是刻意的显式放行。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/extra-models/)。增补内容单独标注，不与官方混排。

书接上文，多个关联模型这种情况很常见。

特别是用户模型，因为：

- **输入模型**应该含密码
- **输出模型**不应含密码
- **数据库模型**可能需要包含哈希后的密码

> **危险**
>
> 不要存储用户的明文密码。始终只存储之后可用于校验的“安全哈希”。
>
> 如果你还不了解，可以在[安全性章节](https://fastapi.tiangolo.com/zh/tutorial/security/simple-oauth2/#password-hashing)中学习什么是“密码哈希”。

### 多个模型

下面的代码展示了不同模型处理密码字段的方式，及使用位置的大致思路：

```python
from fastapi import FastAPI
from pydantic import BaseModel, EmailStr

app = FastAPI()

class UserIn(BaseModel):
    username: str
    password: str
    email: EmailStr
    full_name: str | None = None

class UserOut(BaseModel):
    username: str
    email: EmailStr
    full_name: str | None = None

class UserInDB(BaseModel):
    username: str
    hashed_password: str
    email: EmailStr
    full_name: str | None = None

def fake_password_hasher(raw_password: str):
    return "supersecret" + raw_password

def fake_save_user(user_in: UserIn):
    hashed_password = fake_password_hasher(user_in.password)
    user_in_db = UserInDB(**user_in.model_dump(), hashed_password=hashed_password)
    print("User saved! ..not really")
    return user_in_db

@app.post("/user/", response_model=UserOut)
async def create_user(user_in: UserIn):
    user_saved = fake_save_user(user_in)
    return user_saved
```

#### 关于 `**user_in.model_dump()`

##### Pydantic 的 `.model_dump()`

`user_in` 是类 `UserIn` 的 Pydantic 模型。

Pydantic 模型有 `.model_dump()` 方法，会返回包含模型数据的 `dict`。

因此，如果使用如下方式创建 Pydantic 对象 `user_in`：

```text
user_in = UserIn(username="john", password="secret", email="john.doe@example.com")
```

就能以如下方式调用：

```text
user_dict = user_in.model_dump()
```

现在，变量 `user_dict` 中的是包含数据的 `dict`（它是 `dict`，不是 Pydantic 模型对象）。

以如下方式调用：

```text
print(user_dict)
```

输出的就是 Python `dict`：

```json
{
    "username": "john",
    "password": "secret",
    "email": "john.doe@example.com",
    "full_name": None,
}
```

##### 解包 `dict`

把 `dict`（如 `user_dict`）以 `**user_dict` 形式传递给函数（或类），Python 会执行“解包”。它会把 `user_dict` 的键和值作为关键字参数直接传递。

因此，接着上面的 `user_dict` 继续编写如下代码：

```text
UserInDB(**user_dict)
```

就会生成如下结果：

```text
UserInDB(
    username="john",
    password="secret",
    email="john.doe@example.com",
    full_name=None,
)
```

或更精准，直接使用 `user_dict`（无论它将来包含什么字段）：

```text
UserInDB(
    username=user_dict["username"],
    password=user_dict["password"],
    email=user_dict["email"],
    full_name=user_dict["full_name"],
)
```

##### 用另一个模型的内容生成 Pydantic 模型

上例中 ，从 `user_in.model_dump()` 中得到了 `user_dict`，下面的代码：

```text
user_dict = user_in.model_dump()
UserInDB(**user_dict)
```

等效于：

```text
UserInDB(**user_in.model_dump())
```

...因为 `user_in.model_dump()` 是 `dict`，在传递给 `UserInDB` 时，把 `**` 加在 `user_in.model_dump()` 前，可以让 Python 进行解包。

这样，就可以用其它 Pydantic 模型中的数据生成 Pydantic 模型。

##### 解包 `dict` 并添加额外关键字参数

接下来，继续添加关键字参数 `hashed_password=hashed_password`，例如：

```text
UserInDB(**user_in.model_dump(), hashed_password=hashed_password)
```

...输出结果如下：

```text
UserInDB(
    username=user_dict["username"],
    password=user_dict["password"],
    email=user_dict["email"],
    full_name=user_dict["full_name"],
    hashed_password=hashed_password,
)
```

> **警告**
>
> 配套的辅助函数 `fake_password_hasher` 和 `fake_save_user` 仅用于演示可能的数据流，当然并不提供真实的安全性。

### 减少重复

减少代码重复是 **FastAPI** 的核心思想之一。

代码重复会导致 bug、安全问题、代码失步等问题（更新了某个位置的代码，但没有同步更新其它位置的代码）。

上面的这些模型共享了大量数据，拥有重复的属性名和类型。

我们可以做得更好。

声明 `UserBase` 模型作为其它模型的基类。然后，用该类衍生出继承其属性（类型声明、校验等）的子类。

所有数据转换、校验、文档等功能仍将正常运行。

这样，就可以仅声明模型之间的差异部分（具有明文的 `password`、具有 `hashed_password` 以及不包括密码）：

```python
from fastapi import FastAPI
from pydantic import BaseModel, EmailStr

app = FastAPI()

class UserBase(BaseModel):
    username: str
    email: EmailStr
    full_name: str | None = None

class UserIn(UserBase):
    password: str

class UserOut(UserBase):
    pass

class UserInDB(UserBase):
    hashed_password: str

def fake_password_hasher(raw_password: str):
    return "supersecret" + raw_password

def fake_save_user(user_in: UserIn):
    hashed_password = fake_password_hasher(user_in.password)
    user_in_db = UserInDB(**user_in.model_dump(), hashed_password=hashed_password)
    print("User saved! ..not really")
    return user_in_db

@app.post("/user/", response_model=UserOut)
async def create_user(user_in: UserIn):
    user_saved = fake_save_user(user_in)
    return user_saved
```

### `Union` 或 `anyOf`

响应可以声明为两个或多个类型的 `Union`，即该响应可以是这些类型中的任意一种。

在 OpenAPI 中会用 `anyOf` 表示。

为此，请使用 Python 标准类型提示 [`typing.Union`](https://docs.python.org/3/library/typing.html#typing.Union)：

> **注意**
>
> 定义 [`Union`](https://pydantic.dev/docs/validation/latest/concepts/unions/) 类型时，要把更具体的类型写在前面，然后是不太具体的类型。下例中，更具体的 `PlaneItem` 位于 `Union[PlaneItem, CarItem]` 中的 `CarItem` 之前。

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class BaseItem(BaseModel):
    description: str
    type: str

class CarItem(BaseItem):
    type: str = "car"

class PlaneItem(BaseItem):
    type: str = "plane"
    size: int

items = {
    "item1": {"description": "All my friends drive a low rider", "type": "car"},
    "item2": {
        "description": "Music is my aeroplane, it's my aeroplane",
        "type": "plane",
        "size": 5,
    },
}

@app.get("/items/{item_id}", response_model=PlaneItem | CarItem)
async def read_item(item_id: str):
    return items[item_id]
```

#### Python 3.10 中的 `Union`

在这个示例中，我们把 `Union[PlaneItem, CarItem]` 作为参数 `response_model` 的值传入。

因为这是作为“参数的值”而不是放在“类型注解”中，所以即使在 Python 3.10 也必须使用 `Union`。

如果是在类型注解中，我们就可以使用竖线：

```text
some_variable: PlaneItem | CarItem
```

但如果把它写成赋值 `response_model=PlaneItem | CarItem`，就会报错，因为 Python 会尝试在 `PlaneItem` 和 `CarItem` 之间执行一个“无效的运算”，而不是把它当作类型注解来解析。

### 模型列表

同样地，你可以声明由对象列表构成的响应。

为此，请使用标准的 Python `list`：

```python
from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

class Item(BaseModel):
    name: str
    description: str

items = [
    {"name": "Foo", "description": "There comes my hero"},
    {"name": "Red", "description": "It's my aeroplane"},
]

@app.get("/items/", response_model=list[Item])
async def read_items():
    return items
```

### 任意 `dict` 的响应

你也可以使用普通的任意 `dict` 来声明响应，只需声明键和值的类型，无需使用 Pydantic 模型。

如果你事先不知道有效的字段/属性名（Pydantic 模型需要预先知道字段）时，这很有用。

此时，可以使用 `dict`：

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/keyword-weights/", response_model=dict[str, float])
async def read_keyword_weights():
    return {"foo": 2.3, "bar": 3.4}
```

### 小结

针对不同场景，可以随意使用不同的 Pydantic 模型并通过继承复用。

当一个实体需要具备不同的“状态”时，无需只为该实体定义一个数据模型。例如，**用户**“实体”就可能有包含 `password`、包含 `password_hash` 以及不含密码等多种状态。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class UserBase(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;username: str<br>
&nbsp;&nbsp;&nbsp;&nbsp;email: str<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">class UserIn(UserBase):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;password: str            # 只进不出<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">class UserOut(UserBase):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;pass                     # 对外形状<br>
<br>
@app.post(&quot;/users/&quot;, <span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">response_model=UserOut</span>)<br>
def create_user(user: UserIn):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return save_user(user)   # 返回对象含哈希也无妨，会被过滤
</div>

## 项目对照（agent-starter）（增补）

当前 `app.py` 的 `/agent` 返回裸 `dict`，`tool/args/result` 全靠手写拼装，没有出参契约。按本节改造的方向：

- 入参已有 `AgentRequest`（含长度校验与去空白），保持不变。
- 新增 `AgentResponse` 作为 `response_model`：只声明 `tool`、`args`、`result`，内部调试信息（如模型原始输出、耗时、内部错误堆栈）即使混进返回对象也出不去。
- Agent 回复天然是两种形状：「直接文本回复」与「工具调用结果」，可用 Union + `Literal` 判别字段（如 `kind: Literal["reply"]` / `kind: Literal["tool"]`）表达，前端按 `kind` 分发渲染。
- 工具执行结果若包含文件路径、密钥片段，出参模型是最后一道闸；但**过滤不等于脱敏**，`result` 字段内部的字符串内容不会被检查，敏感内容仍要在生成处处理。
- 之后接真实模型时，`ToolCall` 是「模型输出」这一内部模型，同样不该直接当响应返回，应映射到 `AgentResponse` 再出去。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/extra-models/

## 总结

- **入参、出参、存库三模型分离**：`UserIn`（含 `password`）、`UserOut`（无密码）、`UserInDB`（含 `hashed_password`），不要一个模型走天下。
- **继承消重复**：公共字段放 `UserBase`，子类只加差异字段。
- **`response_model=UserOut` 会过滤**：函数就算返回了带 `hashed_password` 的对象，对外也只剩 `UserOut` 的字段，多余字段被丢弃、缺失字段按模型补默认值或报错。

- [ ] 能画出 UserBase / UserIn / UserOut / UserInDB 的继承关系并说清各自字段差异。
- [ ] 能解释为什么函数返回 `UserInDB` 而响应里没有 `hashed_password`。
- [ ] 给 `/agent` 设计 `AgentResponse`，并说清哪些内部字段不该出现在里面。
- [ ] Union 响应里判别字段的作用能举例说明。
- [ ] 运行示例，确认三处断言（单对象过滤、Union 分发、列表过滤）都通过。
