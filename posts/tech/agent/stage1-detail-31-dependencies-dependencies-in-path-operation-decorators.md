---
title: "装饰器中的依赖"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 33
slug: stage1-detail-31-dependencies-dependencies-in-path-operation-decorators
summary: "会把纯校验依赖放进装饰器 dependencies 列表。理解执行顺序与短路语义，能与参数依赖正确分工。会用路由器级 dependencies 给一组接口统一加校验。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 31-dependencies-dependencies-in-path-operation-decorators</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/">https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/</a></small>

## 本节目标

- 会把纯校验依赖放进装饰器 dependencies 列表。
- 理解执行顺序与短路语义，能与参数依赖正确分工。
- 会用路由器级 dependencies 给一组接口统一加校验。

<details>
<summary>核心要点速览</summary>

- 写法：`@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])`，列表里可放多个。
- 执行顺序：按列表顺序依次跑，任一抛 `HTTPException` 立即短路，后面的依赖与接口函数都不执行。
- 与参数依赖的区别：参数依赖把返回值注入接口；装饰器依赖返回值被丢弃，纯为副作用（校验、日志、限流）。
- **需要返回值就别放装饰器**：当前用户对象这类要用的数据，仍写参数依赖（28/30 节）。
- 依赖函数的参数规则不变：照样声明 `Header/Query`，校验失败回对应错误码，参数进 OpenAPI 文档。
- 路由器级同理：`APIRouter(prefix="/admin", dependencies=[...])`，组内接口共享校验，不必逐个声明。
- 三个层级别混：接口装饰器管单个、路由器管一组、应用全局管全部（32 节）。
- 典型用途：token/key 双头校验、IP 白名单、请求日志、维护模式开关。
- 类比 Spring：像方法上的 `@PreAuthorize` 注解，只管放行与否、不传数据。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/dependencies/dependencies-in-path-operation-decorators/)。增补内容单独标注，不与官方混排。

有时，我们并不需要在*路径操作函数*中使用依赖项的返回值。

或者说，有些依赖项不返回值。

但仍要执行或解析该依赖项。

对于这种情况，不必在声明*路径操作函数*的参数时使用 `Depends`，而是可以在*路径操作装饰器*中添加一个由 `dependencies` 组成的 `list`。

### 在*路径操作装饰器*中添加 `dependencies` 参数

*路径操作装饰器*支持可选参数 `dependencies`。

本例使用由 `Depends()` 对象组成的 `list`。

```python
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

async def verify_token(x_token: Annotated[str, Header()]):
    if x_token != "fake-super-secret-token":
        raise HTTPException(status_code=400, detail="X-Token header invalid")

async def verify_key(x_key: Annotated[str, Header()]):
    if x_key != "fake-super-secret-key":
        raise HTTPException(status_code=400, detail="X-Key header invalid")
    return x_key

@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])
async def read_items():
    return [{"item": "Foo"}, {"item": "Bar"}]
```

路径操作装饰器依赖项的执行或解析方式和普通依赖项一样，但就算这些依赖项会返回值，它们的值也不会传递给*路径操作函数*。

如果你已经使用 `VerifiedKey = Annotated[str, Depends(verify_key)]` 作为函数参数类型，就可以向装饰器传入 `dependencies=[Depends(verify_token), VerifiedKey]`。你可以在 FastAPI 接受 `dependencies=` 的任何地方复用同一个别名。

> **提示**
>
> 有些编辑器会检查代码中没使用过的函数参数，并显示错误提示。
>
> 在*路径操作装饰器*中使用 `dependencies` 参数，可以确保在执行依赖项的同时，避免编辑器/工具报错。
>
> 使用路径装饰器依赖项还可以避免开发新人误会代码中包含无用的未使用参数。

> **注意**
>
> 本例中，使用的是自定义请求头 `X-Key` 和 `X-Token`。
>
> 但实际开发中，尤其是在实现安全措施时，最好使用 FastAPI 内置的[安全工具（下一章）](https://fastapi.tiangolo.com/zh/tutorial/security/)。

### 依赖项错误和返回值

路径装饰器依赖项也可以使用普通的依赖项*函数*。

#### 依赖项的需求项

路径装饰器依赖项可以声明请求的需求项（比如请求头）或其他子依赖项：

```python
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

async def verify_token(x_token: Annotated[str, Header()]):
    if x_token != "fake-super-secret-token":
        raise HTTPException(status_code=400, detail="X-Token header invalid")

async def verify_key(x_key: Annotated[str, Header()]):
    if x_key != "fake-super-secret-key":
        raise HTTPException(status_code=400, detail="X-Key header invalid")
    return x_key

@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])
async def read_items():
    return [{"item": "Foo"}, {"item": "Bar"}]
```

#### 触发异常

路径装饰器依赖项与正常的依赖项一样，可以 `raise` 异常：

```python
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

async def verify_token(x_token: Annotated[str, Header()]):
    if x_token != "fake-super-secret-token":
        raise HTTPException(status_code=400, detail="X-Token header invalid")

async def verify_key(x_key: Annotated[str, Header()]):
    if x_key != "fake-super-secret-key":
        raise HTTPException(status_code=400, detail="X-Key header invalid")
    return x_key

@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])
async def read_items():
    return [{"item": "Foo"}, {"item": "Bar"}]
```

#### 返回值

无论路径装饰器依赖项是否返回值，路径操作都不会使用这些值。

因此，可以复用在其他位置使用过的、（能返回值的）普通依赖项，即使没有使用这个值，也会执行该依赖项：

```python
from typing import Annotated

from fastapi import Depends, FastAPI, Header, HTTPException

app = FastAPI()

async def verify_token(x_token: Annotated[str, Header()]):
    if x_token != "fake-super-secret-token":
        raise HTTPException(status_code=400, detail="X-Token header invalid")

async def verify_key(x_key: Annotated[str, Header()]):
    if x_key != "fake-super-secret-key":
        raise HTTPException(status_code=400, detail="X-Key header invalid")
    return x_key

@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])
async def read_items():
    return [{"item": "Foo"}, {"item": "Bar"}]
```

### 为一组路径操作定义依赖项

稍后，[大型应用 - 多文件](https://fastapi.tiangolo.com/zh/tutorial/bigger-applications/)一章中会介绍如何使用多个文件创建大型应用程序，在这一章中，您将了解到如何为一组*路径操作*声明单个 `dependencies` 参数。

### 全局依赖项

接下来，我们将学习如何为 `FastAPI` 应用程序添加全局依赖项，创建应用于每个*路径操作*的依赖项。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
def verify_token(x_token: Annotated[str | None, Header()] = None):<br>
&nbsp;&nbsp;&nbsp;&nbsp;if x_token != &quot;secret-token&quot;:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">raise HTTPException(status_code=403, detail=&quot;X-Token header invalid&quot;)</span><br>
<br>
def verify_key(x_key: Annotated[str | None, Header()] = None):<br>
&nbsp;&nbsp;&nbsp;&nbsp;if x_key != &quot;secret-key&quot;:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(status_code=403, detail=&quot;X-Key header invalid&quot;)<br>
<br>
@app.get(&quot;/items/&quot;, <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">dependencies=[Depends(verify_token), Depends(verify_key)]</span>)<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">def list_items():</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return [{&quot;name&quot;: &quot;item-1&quot;}]
</div>

## 项目对照（agent-starter）（增补）

- 敏感操作接口（删除会话、改工具配置）加装饰器校验，业务签名不被污染。
- admin 组用路由器级依赖统一拦，配合 30 节的权限层子依赖做角色判断。
- `/agent` 若只需校验配额放行用装饰器；需要当前用户数据做个性化时用参数依赖，两者按需组合。
- 错误码保持分工一致：凭证无效与权限不足按 30 节规则，别每个依赖自创一套。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/

## 总结

- 写法：`@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])`，列表里可放多个。
- 执行顺序：按列表顺序依次跑，任一抛 `HTTPException` 立即短路，后面的依赖与接口函数都不执行。
- 与参数依赖的区别：参数依赖把返回值注入接口。

- [ ] 能写双头校验的装饰器依赖并验证短路顺序。
- [ ] 能说清装饰器依赖与参数依赖的分工标准。
- [ ] 能用路由器级 dependencies 保护一组接口。
- [ ] 运行示例，确认无头、单头、双头、路由器四组断言通过。
