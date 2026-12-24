---
title: "子依赖⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 32
slug: stage1-detail-30-dependencies-sub-dependencies
summary: "会把依赖链式组装成分层结构（资源 → 身份 → 权限）。理解同一请求内依赖结果缓存与 use_cache=False 的用途。能区分 401/403 并在对应层抛出。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 30-dependencies-sub-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-sub-dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies-sub-dependencies/</a></small>

## 本节目标

- 会把依赖链式组装成分层结构（资源 → 身份 → 权限）。
- 理解同一请求内依赖结果缓存与 `use_cache=False` 的用途。
- 能区分 401/403 并在对应层抛出。

## 核心要点速览

- 子依赖写法与普通依赖相同：依赖函数的参数里写 `Annotated[dict, Depends(get_db)]`，框架递归先执行内层。
- 典型链：`get_db` 提供连接，`get_current_user` 依赖它 + token 头查用户，`require_admin` 再依赖当前用户查角色。
- **401 与 403 分工**：没认证/凭证无效 401，已认证但权限不足 403，子依赖链天然分层处理。
- **结果缓存**：同一请求内多处依赖同一函数，默认只执行一次、复用结果，不会重复查库开连接。
- `Depends(get_db, use_cache=False)` 强制每次重新执行，需要新鲜连接、随机值、时间戳时才用。
- 链中任一层抛 `HTTPException`，整条链短路，接口函数不执行。
- 依赖树在文档中合并展示：子依赖的查询/请求头参数都会出现在接口的 OpenAPI 描述里。
- 分层原则：底层依赖管资源（连接、配置），中层管身份（当前用户），上层管权限（角色、配额）。
- 类比 Spring：Bean 之间互相注入是同一思想，FastAPI 是按请求执行的函数链。

## 分段学

### 依赖套依赖

依赖函数的参数同样可以是依赖，框架递归解析整棵依赖树，自底向上执行：

```python
def get_db() -> dict:
    return {"users": USERS}

def get_current_user(db: Annotated[dict, Depends(get_db)],
                     x_token: Annotated[str | None, Header()] = None) -> dict:
    user = db["users"].get(x_token or "")
    if user is None:
        raise HTTPException(status_code=401, detail="invalid token")
    return user

def require_admin(user: Annotated[dict, Depends(get_current_user)]) -> dict:
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="admin only")
    return user

@app.get("/admin")
def admin(user: Annotated[dict, Depends(require_admin)]):
    return {"hello": user["name"]}
```

接口只声明最上层 `require_admin`，框架自动先跑 `get_db`、再 `get_current_user`、最后 `require_admin`。
类比 Spring：Bean 互相注入组装对象图；FastAPI 是按请求执行的函数链，每层可抛错短路整条链。

### 分层原则与 401/403

- **资源层**（`get_db`、配置、模型客户端）：提供基础设施，不关心谁在调用。
- **身份层**（`get_current_user`）：凭证换用户，查不到抛 **401**（不知道你是谁）。
- **权限层**（`require_admin`、配额检查）：已知身份判资格，不足抛 **403**（知道你是谁但不许）。
示例验证：lin 访问 `/admin` 得 403，无 token 访问 `/me` 得 401。分层让错误码语义天然正确，不必在接口里写嵌套判断。
每层只依赖下一层、不跨层乱抓，链才好测：测权限层时覆盖身份层返回假用户即可。

### 结果缓存：一请求一执行

同一请求内多处依赖同一函数，框架默认只执行一次并复用结果。示例用计数器验证：`/both` 同时依赖 `get_db` 与 `get_current_user`（内部也依赖 `get_db`），`get_db` 只跑了一次。
这对开连接、查用户这类操作至关重要：不必担心声明处多了就重复查库。
需要每次新鲜结果时显式关缓存：

```python
@app.get("/fresh")
def fresh(a: Annotated[dict, Depends(get_db, use_cache=False)],
          b: Annotated[dict, Depends(get_db, use_cache=False)]):
    return {"a": a["conn_id"], "b": b["conn_id"]}  # 两次执行，id 不同
```

适用：随机值、时间戳、必须独立的连接。默认开缓存是正确选择，关缓存要有明确理由。

### 文档与参数合并

依赖树的参数（查询、请求头等）合并进接口的 OpenAPI 描述：`/admin` 文档里能看到 `X-Token` 头，尽管接口函数签名里没有它。
好处是调用方看文档就知道要带什么；代价是依赖链深时参数来源不直观，命名要自解释，冲突的同名参数要确认语义一致。

### 常见坑

- **链太深**：五六层以上排查困难，能合并的相邻层合并，保持资源/身份/权限三层左右。
- **底层依赖做重活又关缓存**：每请求重复查库开连接，性能悄悄崩。
- **401/403 混抛**：身份问题抛 403 会让客户端误判，严格按层分工。
- **依赖里存请求级状态到全局**：并发串话，状态走返回值传递。
- **同名参数语义不同**：依赖树合并参数时冲突，改名区分。

### 看图学示例

```python
def get_db() -> dict:
    return {"users": USERS}

def get_current_user(db: Annotated[dict, Depends(get_db)],
                     x_token: Annotated[str | None, Header()] = None) -> dict:
    user = db["users"].get(x_token or "")
    if user is None:
        raise HTTPException(status_code=401, detail="invalid token")
    return user

def require_admin(user: Annotated[dict, Depends(get_current_user)]) -> dict:
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="admin only")
    return user

@app.get("/admin")
def admin(user: Annotated[dict, Depends(require_admin)]):
    return {"hello": user["name"]}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
def get_db() -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;users&quot;: USERS}<br>
<br>
def get_current_user(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">db: Annotated[dict, Depends(get_db)]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;x_token: Annotated[str | None, Header()] = None) -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;user = db[&quot;users&quot;].get(x_token or &quot;&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;if user is None:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(status_code=401, detail=&quot;invalid token&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;return user<br>
<br>
def require_admin(<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">user: Annotated[dict, Depends(get_current_user)]</span>) -&gt; dict:<br>
&nbsp;&nbsp;&nbsp;&nbsp;if user[&quot;role&quot;] != &quot;admin&quot;:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">raise HTTPException(status_code=403, detail=&quot;admin only&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return user<br>
<br>
@app.get(&quot;/admin&quot;)<br>
def admin(user: Annotated[dict, Depends(require_admin)]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;hello&quot;: user[&quot;name&quot;]}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Depends(get_db)</b>：依赖里还能声明依赖，形成子依赖链，框架按序解析。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Depends(get_current_user)</b>：require_admin 复用 get_current_user，不重复写认证逻辑。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">403 admin only</b>：已登录但权限不够是 403，未登录是 401，别混。</span></div></div>
</div>

## 项目对照（agent-starter）

规划中的依赖链：

- `get_settings`（资源层）：模型名、超时、配额上限等配置。
- `get_model_client` 依赖 settings：构造模型客户端，测试时覆盖成 mock。
- `get_current_user` 依赖数据库 + token：身份层，36 节正式形态。
- `check_quota` 依赖当前用户：权限层，超限 429 拦在调用模型之前，省钱也省时。
- 工具权限分层：只读工具普通用户可用，写操作工具走 `require_admin` 同类依赖，Agent 执行前先过权限层。
接口函数最终只声明最上层依赖，业务代码拿到的是已校验的用户与客户端，不再重复样板判断。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-sub-dependencies/

## 总结

- 子依赖写法与普通依赖相同：依赖函数的参数里写 `Annotated[dict, Depends(get_db)]`，框架递归先执行内层。
- 典型链：`get_db` 提供连接，`get_current_user` 依赖它 + token 头查用户，`require_admin` 再依赖当前用户查角色。
- **401 与 403 分工**：没认证/凭证无效 401，已认证但权限不足 403，子依赖链天然分层处理。

- [ ] 能默写 get_db → get_current_user → require_admin 三层链。
- [ ] 能用计数器验证缓存只执行一次，并说清 use_cache=False 的适用场景。
- [ ] 能说清 401/403 各在哪层抛。
- [ ] 运行示例，确认身份、权限、缓存、关缓存四组断言通过。
