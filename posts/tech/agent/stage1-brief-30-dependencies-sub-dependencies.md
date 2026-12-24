---
title: "子依赖⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 32
slug: stage1-brief-30-dependencies-sub-dependencies
summary: "依赖可以依赖其他依赖，链式组装出「数据库 → 当前用户 → 管理员」这类分层；同一请求内同一依赖默认只执行一次。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 30-dependencies-sub-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-sub-dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies-sub-dependencies/</a></small>

**依赖可以依赖其他依赖，链式组装出「数据库 → 当前用户 → 管理员」这类分层**；同一请求内同一依赖默认只执行一次。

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

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/dependencies/sub-dependencies/)。

FastAPI 支持创建含**子依赖项**的依赖项。

并且，可以按需声明任意**深度**的子依赖项嵌套层级。

**FastAPI** 负责处理解析不同深度的子依赖项。

官方本节结构：

- 第一层依赖项 “dependable”
- 第二层依赖项，“dependable”和“dependant”
- 使用依赖项
- 多次使用同一个依赖项
- 小结

## 代码标注图（增补）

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

## 项目对照（agent-starter）（增补）

- 将来链条：`get_settings → get_model_client → get_current_user → check_quota → /agent`，每层只管一件事。
- 工具执行权限按用户角色分层：普通用户只能用只读工具，管理员才能用写操作工具，靠子依赖拦截。
- 数据库连接依赖会被多层共用，缓存语义保证一请求一连接，不浪费也不串话。
- 测试时覆盖底层依赖（如假数据库），上层链自动用假数据，覆盖点选在最底层最省事。

## 延伸（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-sub-dependencies/ 下一节 31 讲装饰器中的依赖（只校验不要返回值）。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 同一请求两处依赖 `get_db`，执行几次？怎么强制每次执行？
2. 401 与 403 在子依赖链里各由哪层抛？
3. 子依赖的参数会出现在接口文档里吗？

<details><summary>答案</summary>

1. 默认一次、结果复用；`use_cache=False` 强制每次执行。
2. 身份层（查不到用户）抛 401，权限层（角色不足）抛 403。
3. 会，依赖树参数合并进接口的 OpenAPI 描述。

</details>

## 总结

- 子依赖写法与普通依赖相同：依赖函数的参数里写 `Annotated[dict, Depends(get_db)]`，框架递归先执行内层。
- 典型链：`get_db` 提供连接，`get_current_user` 依赖它 + token 头查用户，`require_admin` 再依赖当前用户查角色。
- **401 与 403 分工**：没认证/凭证无效 401，已认证但权限不足 403，子依赖链天然分层处理。
