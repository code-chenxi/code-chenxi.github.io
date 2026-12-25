---
title: "获取当前用户：从 token 到用户对象"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门 / 教程-用户指南
seriesOrder: 36
slug: stage1-36-security-get-current-user
summary: "上一节路由只拿到 token 字符串。这一节把字符串翻译成当前用户对象，业务代码直接用 current_user，不用每个接口自己查用户。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 36-security-get-current-user</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security-get-current-user/">https://fastapi.tiangolo.com/tutorial/security-get-current-user/</a></small>

## 本节目标

- 能画出 oauth2_scheme → get_current_user → 接口的依赖链。
- 会写 get_current_user 依赖，把 token 转成当前用户对象注入接口。
- 知道注入的用户类型可自选模型、字典、字符串或数据库实例，不限于 Pydantic User。
- 知道安全与依赖注入代码只写一次，多个接口可复用同一套。

<details>
<summary>核心要点速览</summary>

- **依赖可以套依赖**：`get_current_user` 自己声明 `Depends(oauth2_scheme)`，路由只声明 `Depends(get_current_user)`，FastAPI 按链依次执行。
- **用户模型与数据库模型分开**：对外返回的 `User` 不含密码字段；库里存的 `UserInDB` 多一个 `hashed_password`。响应模型过滤掉敏感字段，避免把密码哈希漏出去。
- **查不到用户抛 401**：token 对应用户不存在时抛 `HTTPException(401, detail="...", headers={"WWW-Authenticate": "Bearer"})`，不要返回 None 让路由自己判断。
- **再叠一层查状态**：`get_current_active_user` 依赖 `get_current_user`，额外检查 `disabled`，被禁用抛 400。权限、状态这类横切检查都这样叠。
- **路由签名变干净**：`current_user: Annotated[User, Depends(get_current_active_user)]` 一行，认证、查用户、查状态全在依赖链里完成。
- **本节 token 仍是假的**：token 还是用户名本身，查库只是拿它当 key。真伪校验在 37、38 节补上，但依赖链的结构从此定型。
- **类型标注让编辑器帮忙**：依赖函数标注返回 `User`，路由里 `current_user.username` 有补全和类型检查，和 Spring 里注入 Principal 的体验类似。

</details>

上一章中，（基于依赖注入系统的）安全系统向*路径操作函数*传递了 `str` 类型的 `token`：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

但这并不实用。

接下来，我们学习如何返回当前用户。

## 创建用户模型

首先，创建 Pydantic 用户模型。

与使用 Pydantic 声明请求体相同，并且可在任何位置使用：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    username: str
    email: str | None = None
    full_name: str | None = None
    disabled: bool | None = None

def fake_decode_token(token):
    return User(
        username=token + "fakedecoded", email="john@example.com", full_name="John Doe"
    )

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    user = fake_decode_token(token)
    return user

@app.get("/users/me")
async def read_users_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user
```

## 创建 `get_current_user` 依赖项

创建 `get_current_user` 依赖项。

还记得依赖项支持子依赖项吗？

`get_current_user` 使用 `oauth2_scheme` 作为依赖项。

与之前直接在路径操作中的做法相同，新的 `get_current_user` 依赖项从子依赖项 `oauth2_scheme` 中接收 `str` 类型的 `token`：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    username: str
    email: str | None = None
    full_name: str | None = None
    disabled: bool | None = None

def fake_decode_token(token):
    return User(
        username=token + "fakedecoded", email="john@example.com", full_name="John Doe"
    )

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    user = fake_decode_token(token)
    return user

@app.get("/users/me")
async def read_users_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user
```

## 获取用户

`get_current_user` 使用创建的（伪）工具函数，该函数接收 `str` 类型的令牌，并返回 Pydantic 的 `User` 模型：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    username: str
    email: str | None = None
    full_name: str | None = None
    disabled: bool | None = None

def fake_decode_token(token):
    return User(
        username=token + "fakedecoded", email="john@example.com", full_name="John Doe"
    )

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    user = fake_decode_token(token)
    return user

@app.get("/users/me")
async def read_users_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user
```

## 注入当前用户

在*路径操作* 的 `Depends` 中使用 `get_current_user`：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    username: str
    email: str | None = None
    full_name: str | None = None
    disabled: bool | None = None

def fake_decode_token(token):
    return User(
        username=token + "fakedecoded", email="john@example.com", full_name="John Doe"
    )

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    user = fake_decode_token(token)
    return user

@app.get("/users/me")
async def read_users_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user
```

注意，此处把 `current_user` 的类型声明为 Pydantic 的 `User` 模型。

这有助于在函数内部使用代码补全和类型检查。

> **提示**
>
> 还记得请求体也是使用 Pydantic 模型声明的吧。
>
> 放心，因为使用了 `Depends`，**FastAPI** 不会搞混。

> **提示**
>
> 依赖系统的这种设计方式可以支持不同的依赖项（不同的“可依赖项”）返回同一个 `User` 模型。
>
> 而不是局限于只能有一个返回该类型数据的依赖项。

## 其它模型

接下来，直接在*路径操作函数*中获取当前用户，并用 `Depends` 在**依赖注入**系统中处理安全机制。

开发者可以使用任何模型或数据满足安全需求（本例中是 Pydantic 的 `User` 模型）。

而且，不局限于只能使用特定的数据模型、类或类型。

不想在模型中使用 `username`，而是使用 `id` 和 `email`？当然可以。这些工具也支持。

只想使用字符串？或字典？甚至是数据库类模型的实例？工作方式都一样。

实际上，就算登录应用的不是用户，而是只拥有访问令牌的机器人、程序或其它系统？工作方式也一样。

尽管使用应用所需的任何模型、类、数据库。**FastAPI** 通过依赖注入系统都能帮您搞定。

## 代码大小

这个示例看起来有些冗长。毕竟这个文件同时包含了安全、数据模型的工具函数，以及路径操作等代码。

但，关键是：

**安全和依赖注入的代码只需要写一次。**

就算写得再复杂，也只是在一个位置写一次就够了。所以，要多复杂就可以写多复杂。

但是，就算有数千个端点（*路径操作*），它们都可以使用同一个安全系统。

而且，所有端点（或它们的任何部件）都可以利用这些依赖项或任何其它依赖项。

所有*路径操作*只需 3 行代码就可以了：

```python
from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel

app = FastAPI()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

class User(BaseModel):
    username: str
    email: str | None = None
    full_name: str | None = None
    disabled: bool | None = None

def fake_decode_token(token):
    return User(
        username=token + "fakedecoded", email="john@example.com", full_name="John Doe"
    )

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]):
    user = fake_decode_token(token)
    return user

@app.get("/users/me")
async def read_users_me(current_user: Annotated[User, Depends(get_current_user)]):
    return current_user
```

## 小结

现在，我们可以直接在*路径操作函数*中获取当前用户。

至此，安全的内容已经讲了一半。

只要再为用户或客户端的*路径操作*添加真正发送 `username` 和 `password` 的功能就可以了。

下一章见。

## 总结

- **依赖可以套依赖**：`get_current_user` 自己声明 `Depends(oauth2_scheme)`，路由只声明 `Depends(get_current_user)`，FastAPI 按链依次执行。
- **用户模型与数据库模型分开**：对外返回的 `User` 不含密码字段。
- **查不到用户抛 401**：token 对应用户不存在时抛 `HTTPException(401, detail="...", headers={"WWW-Authenticate": "Bearer"})`，不要返回 None 让路由自己判断。
