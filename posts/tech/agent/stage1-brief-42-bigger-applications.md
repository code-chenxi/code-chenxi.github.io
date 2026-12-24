---
title: "大型应用拆分：APIRouter 分模块 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 44
slug: stage1-brief-42-bigger-applications
summary: "路由全挤在 app.py 里迟早失控。APIRouter 把接口按业务拆到不同模块，每个模块管自己的前缀、标签和依赖，主文件只负责组装。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 42-bigger-applications</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/bigger-applications/">https://fastapi.tiangolo.com/tutorial/bigger-applications/</a></small>

路由全挤在 `app.py` 里迟早失控。`APIRouter` 把接口按业务拆到不同模块，每个模块管自己的前缀、标签和依赖，主文件只负责组装。
类比 Spring 的多个 `@RestController`：每个类管一个资源，框架统一注册。FastAPI 里这个注册动作叫 `include_router`。

## 本节目标

- 能按模块拆 APIRouter
- 知道 prefix/tags/dependencies 的作用
- 能用 include_router 组装应用

## 核心要点速览

- **APIRouter 是迷你 FastAPI**：`router = APIRouter(prefix="/users", tags=["users"])`，路由装饰器用法与 app 完全相同，写完在主文件 `app.include_router(router)`。
- **prefix 统一加路径前缀**：模块内只写 `/me`、`/{id}`，拼上 prefix 成 `/users/me`。改前缀只改一处。
- **tags 决定文档分组**：`/docs` 里按 tags 折叠分组，接口多了以后找起来快得多。
- **router 级依赖**：`APIRouter(dependencies=[Depends(verify_token)])` 让整组接口共享认证等依赖，不用每个路由重复写。
- **include 时可再加料**：`app.include_router(router, prefix="/api/v1", dependencies=[...])`，同一 router 可挂到不同前缀复用（如新旧版本并存）。
- **responses 统一声明**：router 级 `responses={404: {"description": "不存在"}}` 让整组接口的文档带上统一错误说明。
- **主文件只做组装**：`main.py` 创建 app、加中间件、include 各 router，不写业务路由。看到主文件就知道应用由哪些模块构成。
- **共享代码放 dependencies 模块**：`get_db`、`get_current_user` 这类跨模块依赖放独立文件，router 们共同 import，避免循环导入。

## 分段学

### 看图学示例

```python
from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException

async def verify_token(x_token: str = Header()):
    if x_token != "demo-token":
        raise HTTPException(400, "X-Token 头不正确")

users = APIRouter(prefix="/users", tags=["users"],
                  dependencies=[Depends(verify_token)])
items = APIRouter(prefix="/items", tags=["items"],
                  dependencies=[Depends(verify_token)])

@users.get("/me")
async def read_me():
    return {"username": "chenxi"}

@items.get("/")
async def list_items():
    return [{"name": "键盘"}]

app = FastAPI()
app.include_router(users)
app.include_router(items)
```

### 看图学示例

```python
from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException

async def verify_token(x_token: str = Header()):
    if x_token != "demo-token":
        raise HTTPException(400, "X-Token 头不正确")

users = APIRouter(prefix="/users", tags=["users"],
                  dependencies=[Depends(verify_token)])
items = APIRouter(prefix="/items", tags=["items"],
                  dependencies=[Depends(verify_token)])

@users.get("/me")
async def read_me():
    return {"username": "chenxi"}

@items.get("/")
async def list_items():
    return [{"name": "键盘"}]

app = FastAPI()
app.include_router(users)
app.include_router(items)
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import APIRouter, Depends, FastAPI, Header, HTTPException<br>
<br>
async def verify_token(x_token: str = Header()):<br>
&nbsp;&nbsp;&nbsp;&nbsp;if x_token != &quot;demo-token&quot;:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(400, &quot;X-Token 头不正确&quot;)<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">users = APIRouter(prefix=&quot;/users&quot;, tags=[&quot;users&quot;],</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;dependencies=[Depends(verify_token)])<br>
items = APIRouter(prefix=&quot;/items&quot;, tags=[&quot;items&quot;],<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;dependencies=[Depends(verify_token)])<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">@users.get(&quot;/me&quot;)</span><br>
async def read_me():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;username&quot;: &quot;chenxi&quot;}<br>
<br>
@items.get(&quot;/&quot;)<br>
async def list_items():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return [{&quot;name&quot;: &quot;键盘&quot;}]<br>
<br>
app = FastAPI()<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">app.include_router(users)</span><br>
app.include_router(items)
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">APIRouter(prefix, tags)</b>：按模块拆 router：统一前缀、文档分组、公共依赖一处声明。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">@users.get</b>：路由挂在 router 上，最终路径是 prefix + 这里的路径。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">include_router</b>：主 app 只负责组装各模块 router，结构随项目长大不乱。</span></div></div>
</div>

### 官方示意图

![官方示例文件结构（包/子包/模块）](/post-images/fastapi-official/42-bigger-applications-package.drawio.svg)

<small>图：官方示例文件结构（包/子包/模块）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/bigger-applications/](https://fastapi.tiangolo.com/tutorial/bigger-applications/)</small>

![文档中的接口分组](/post-images/fastapi-official/42-bigger-applications-image01.png)

<small>图：文档中的接口分组。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/bigger-applications/](https://fastapi.tiangolo.com/tutorial/bigger-applications/)</small>

## 项目对照（agent-starter）

agent-starter 现在 `app.py` 只有两个接口还撑得住；加认证、会话、历史、评估接口后必须拆。
建议结构：`routers/agent.py`、`routers/conversations.py`、`routers/auth.py`、`dependencies.py`（get_db/current_user）、`schemas.py`，主文件只组装。

## 一问一答

1. router 级 dependencies 有什么用？
2. include_router 时加 prefix 会怎样？
3. 共享依赖为什么放独立模块？

<details><summary>答案</summary>

1. 整组接口共享认证等依赖，不用逐路由重复声明。
2. 与 router 自带 prefix 叠加，如 /api/v1 + /users。
3. 避免 router 之间互相 import 造成循环导入。

</details>

## 总结

- **APIRouter 是迷你 FastAPI**：`router = APIRouter(prefix="/users", tags=["users"])`，路由装饰器用法与 app 完全相同，写完在主文件 `app.include_router(router)`。
- **prefix 统一加路径前缀**：模块内只写 `/me`、`/{id}`，拼上 prefix 成 `/users/me`。
- **tags 决定文档分组**：`/docs` 里按 tags 折叠分组，接口多了以后找起来快得多。
