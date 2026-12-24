---
title: "大型应用拆分：APIRouter 分模块 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 44
slug: stage1-detail-42-bigger-applications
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

### 代码骨架

先看骨架，再逐节拆解。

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

### 从单文件到分模块的临界点

接口超过十来个、或出现第二类资源（用户、会话、文件）时就该拆。拆分标准按业务资源，不按 HTTP 方法：一个 router 管一个资源的全部接口。官方教程的目录结构可直接借鉴：

```text
app/
├── main.py            # 组装：建 app、中间件、include_router
├── dependencies.py    # get_db、get_current_user 等共享依赖
├── schemas.py         # 跨模块共用的 Pydantic 模型
└── routers/
    ├── auth.py        # /token
    ├── agent.py       # /agent
    └── conversations.py
```

每个 router 文件顶部声明自己的 prefix/tags/dependencies，文件内自洽；main.py 读起来像目录。

### APIRouter 的四个旋钮

```python
router = APIRouter(
    prefix="/conversations",
    tags=["conversations"],
    dependencies=[Depends(get_current_user)],   # 整组要登录
    responses={404: {"description": "会话不存在"}},
)
```

prefix 省去重复路径，tags 管文档分组，dependencies 管整组横切逻辑，responses 管整组错误文档。注意 router 级依赖的返回值路由拿不到（它只做校验/拦截）；路由需要当前用户对象时，仍要在参数里声明 `Depends(get_current_user)`——依赖会被缓存，同一请求只执行一次，不用担心重复查库。

### include_router 的叠加规则

```python
app.include_router(users)                              # /users/...
app.include_router(items, prefix="/api/v1")            # /api/v1/items/...
app.include_router(admin, dependencies=[Depends(require_admin)])
```

include 时的参数与 router 自带参数叠加：prefix 拼接、dependencies 合并、tags 合并。这让同一套 router 能同时挂新旧版本前缀做灰度迁移。代价是路径来源变多，排查 404 时要把两层 prefix 都算上；团队约定好哪层写什么，别两边都写一半。

### 循环导入怎么避

分模块最常见的坑：router A import router B 的东西，B 又 import A，启动即报错。解法是把共享物下沉：依赖、Schema、模型放独立模块，router 只依赖这些下层模块，互不 import。main.py 在最上层 import 所有 router 组装。依赖方向永远单向：main → routers → dependencies/schemas/models。

### 拆分后测试与文档的变化

文档页按 tags 自动分组，无需额外配置。测试可以只 include 单个 router 建小 app 单测该模块，也可以照旧测完整 app。依赖覆盖（`app.dependency_overrides`，进阶 25 节）在完整 app 上做，替换 get_db 为测试库——拆分不影响这套打法。

### 示例验证点

示例在单文件里模拟两个模块（users/items 两个 router，共享令牌校验依赖），验证：带正确 X-Token 两组接口都通；不带或错令牌被 router 级依赖拦下；路径确实带各自 prefix。真拆文件时把两个 router 各挪一个文件即可，代码不变。

### 常见坑

- router 之间互相 import 共享函数，循环导入启动失败——共享物下沉到 dependencies/schemas。
- prefix 在 router 和 include 两处各写一半，路径拼错查半天。
- 以为 router 级依赖的返回值能进路由参数——它只做拦截，需要值时路由里再声明一次（有缓存不重复执行）。
- 按 HTTP 方法拆文件（get.py/post.py），同一资源的接口散落各处。

### 官方示意图

![官方示例文件结构（包/子包/模块）](/post-images/fastapi-official/42-bigger-applications-package.drawio.svg)

<small>图：官方示例文件结构（包/子包/模块）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/bigger-applications/](https://fastapi.tiangolo.com/tutorial/bigger-applications/)</small>

![文档中的接口分组](/post-images/fastapi-official/42-bigger-applications-image01.png)

<small>图：文档中的接口分组。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/bigger-applications/](https://fastapi.tiangolo.com/tutorial/bigger-applications/)</small>

## 项目对照（agent-starter）

agent-starter 拆分落地方案：`app.py` 瘦身为组装层（建 app、CORS/日志中间件、include 三个 router）；
`routers/auth.py` 放 `/token`（38 节），`routers/agent.py` 放 `/agent` 并在 router 级挂登录依赖，`routers/conversations.py` 放会话与消息 CRUD（41 节），`dependencies.py` 放 get_db 与 get_current_user，`schemas.py` 放 AgentRequest 等模型，`/health` 留在组装层或单独 system router 且不挂认证。拆的时候先原样搬运、跑通现有测试，再加新接口——重构和新功能别混在一个提交里。

## 一问一答

1. 拆分按什么标准？
2. 依赖方向应该怎样？
3. router 级依赖与路由参数依赖重复声明会执行两次吗？

<details><summary>答案</summary>

1. 按业务资源，一个 router 管一个资源的全部接口。
2. 单向：main → routers → dependencies/schemas/models，router 间不互 import。
3. 不会，同一请求内依赖结果被缓存。

</details>

## 总结

- **APIRouter 是迷你 FastAPI**：`router = APIRouter(prefix="/users", tags=["users"])`，路由装饰器用法与 app 完全相同，写完在主文件 `app.include_router(router)`。
- **prefix 统一加路径前缀**：模块内只写 `/me`、`/{id}`，拼上 prefix 成 `/users/me`。
- **tags 决定文档分组**：`/docs` 里按 tags 折叠分组，接口多了以后找起来快得多。
