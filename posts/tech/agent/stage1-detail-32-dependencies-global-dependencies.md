---
title: "全局依赖"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 34
slug: stage1-detail-32-dependencies-global-dependencies
summary: "会声明应用级全局依赖，理解它对全部接口生效。能规划公开/用户/admin 三层校验的路由器划分。理解全局、路由器、接口三层依赖的执行顺序。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 32-dependencies-global-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-global-dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies-global-dependencies/</a></small>

## 本节目标

- 会声明应用级全局依赖，理解它对全部接口生效。
- 能规划公开/用户/admin 三层校验的路由器划分。
- 理解全局、路由器、接口三层依赖的执行顺序。

## 核心要点速览

- 写法：`app = FastAPI(dependencies=[Depends(verify_token)])`，未单独声明的接口也受它管，不怕漏加。
- 执行层级自外向内：全局 → 路由器 → 接口装饰器 → 参数依赖链，任一抛错短路。
- 典型用途：全站鉴权、请求日志、租户解析、维护模式、统一限流。
- 全局依赖同样纯校验不要返回值；要数据仍用参数依赖在各接口声明。
- **公开接口的麻烦**：登录、健康检查若也被全局鉴权拦住就死锁，需把它们拆到不受全局管的应用/路由器，或在依赖里按路径放行（下策）。
- 设计顺序：先想清哪些接口必须公开，再决定全局依赖加在哪一层；全站都要鉴权才用应用级。
- 路由器级叠加：admin 组在全局 token 之外再验 key，示例验证了两层都要过。
- 测试覆盖：全局依赖也可被 `dependency_overrides` 替换，测试时关掉鉴权（阶段2）。
- 类比 Spring：全局过滤器/拦截器管全部请求，路由器级像按路径配置的拦截器链。

## 分段学

### 应用级全局依赖

```python
def verify_token(x_token: Annotated[str | None, Header()] = None):
    if x_token != "secret-token":
        raise HTTPException(status_code=403, detail="X-Token header invalid")

app = FastAPI(dependencies=[Depends(verify_token)])

@app.get("/items/")
def list_items():
    return [{"name": "item-1"}]
```

声明在 `FastAPI(...)` 构造参数里，**所有接口每个请求先执行它**，接口本身不用再声明。示例验证：`/items/` 与 `/users/` 都没单独声明，无 token 时双双 403。
价值是防漏：新增接口自动受保护，不依赖开发者记得加校验。类比 Spring 的全局过滤器/拦截器，管全部请求。

### 与路由器级叠加

```python
admin_router = APIRouter(prefix="/admin", dependencies=[Depends(verify_key)])
app.include_router(admin_router)
```

admin 组接口要先过全局 verify_token，再过路由器级 verify_key，两层都过才进接口。示例验证只有 token 时 `/admin/stats` 仍 403，双头齐全才 200。
执行顺序自外向内：**全局 → 路由器 → 接口装饰器 → 参数依赖链**，任一层抛错短路。便宜的校验放外层先拦，贵的放内层。

### 公开接口的规划问题

全局鉴权有个经典死锁：登录接口本身被拦住，用户永远拿不到 token；健康检查被拦，探活永远失败。解法按优先级：

- **分域路由器**：应用级不挂鉴权，改在用户组/admin 组路由器上挂，公开组（登录、健康检查、文档）不挂。权限划分即路由器划分，最清晰。
- **拆子应用**：公开部分单独一个 FastAPI 应用挂载（进阶 sub-applications），隔离更彻底。
- **依赖里按路径放行**：在 verify 里判断 request.url.path 跳过公开路径。能用但脆弱，路径改名就漏，属下策。
先想清哪些接口必须公开，再决定依赖挂哪层——这是架构决策，不是编码细节。

### 全局依赖适合与不适合

适合：全站鉴权、租户解析、维护模式开关、统一请求日志/限流（纯校验或副作用）。
不适合：需要返回值给业务用的数据（当前用户对象）——那是参数依赖；只对部分接口生效的校验——那是路由器/接口级。
日志与耗时统计这类横切关注，全局依赖与中间件（39 节）都能做：中间件能拿到完整请求/响应并改响应头，依赖能用参数校验与文档生成，按需求选。

### 常见坑

- **全局鉴权拦住登录/健康检查**：先规划公开接口再挂全局。
- **依赖里按路径放行**：脆弱下策，改分域路由器。
- **全局依赖做重活**：每请求都跑，查库要缓存、日志要异步，别拖慢全站。
- **三层重复声明同一依赖**：缓存去重执行但代码冗余，留最外层一处。

### 一个分域划分示例

把接口按校验强度分三组，路由器即边界：

```python
public_router = APIRouter(tags=["public"])                      # 登录、健康检查
user_router = APIRouter(tags=["user"],
                        dependencies=[Depends(verify_token)])   # 登录用户
admin_router = APIRouter(prefix="/admin", tags=["admin"],
                         dependencies=[Depends(verify_token),
                                       Depends(verify_key)])    # 管理员双验
app.include_router(public_router)
app.include_router(user_router)
app.include_router(admin_router)
```

新增接口先想它属于哪组、放进对应路由器，校验自动跟上，不靠逐个接口自觉。
文档 tags 与路由器同步分组，调用方看文档就能分辨哪些接口要带凭证。
若全站确实无公开接口（如纯内网服务），才把校验提到应用级全局，省掉每组重复声明。

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
def verify_token(x_token: Annotated[str | None, Header()] = None):<br>
&nbsp;&nbsp;&nbsp;&nbsp;if x_token != &quot;secret-token&quot;:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(status_code=403, detail=&quot;X-Token header invalid&quot;)<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">app = FastAPI(dependencies=[Depends(verify_token)])</span><br>
<br>
admin_router = <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">APIRouter(prefix=&quot;/admin&quot;, dependencies=[Depends(verify_key)])</span><br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">app.include_router(admin_router)</span>
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">FastAPI(dependencies=[...])</b>：全局依赖：所有接口都先过这道校验，一处声明全局生效。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">APIRouter(dependencies=[...])</b>：路由级依赖：只作用于这个 router 下的接口。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">include_router</b>：把 router 挂进 app，它的依赖随之生效。</span></div></div>
</div>

## 项目对照（agent-starter）

- 服务对内时：全局鉴权一处声明，`/agent`、会话、工具接口全受保护。
- `/health` 必须公开给探活，登录接口必须公开给未登录用户——按第 3 节分域：公开路由器不挂、用户路由器挂鉴权、admin 路由器再叠一层。
- 配额检查不适合全局：它依赖当前用户且只管 Agent 类接口，放参数依赖链（30 节）更准。
- 测试时用 dependency_overrides 替换全局鉴权（阶段2 testing-dependencies），接口测试不必带真实 token。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-global-dependencies/

## 总结

- 写法：`app = FastAPI(dependencies=[Depends(verify_token)])`，未单独声明的接口也受它管，不怕漏加。
- 执行层级自外向内：全局 → 路由器 → 接口装饰器 → 参数依赖链，任一抛错短路。
- 典型用途：全站鉴权、请求日志、租户解析、维护模式、统一限流。

- [ ] 能写应用级全局依赖并验证未声明接口也受管。
- [ ] 能说清公开接口的三种解法及优先级。
- [ ] 能说清三层依赖执行顺序。
- [ ] 运行示例，确认全局拦截、带 token 放行、admin 双层三组断言通过。
