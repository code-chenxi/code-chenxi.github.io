---
title: "全局依赖"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 34
slug: stage1-brief-32-dependencies-global-dependencies
summary: "应用级全局依赖写在 FastAPI(dependencies=[...])，所有接口每个请求先过它；路由器级再叠一层管组内接口。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 32-dependencies-global-dependencies</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-global-dependencies/">https://fastapi.tiangolo.com/tutorial/dependencies-global-dependencies/</a></small>

**应用级全局依赖写在 `FastAPI(dependencies=[...])`，所有接口每个请求先过它**；路由器级再叠一层管组内接口。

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

### 看图学示例

```python
def verify_token(x_token: Annotated[str | None, Header()] = None):
    if x_token != "secret-token":
        raise HTTPException(status_code=403, detail="X-Token header invalid")

app = FastAPI(dependencies=[Depends(verify_token)])

admin_router = APIRouter(prefix="/admin", dependencies=[Depends(verify_key)])
app.include_router(admin_router)
```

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

- 若 Agent 服务整体对内，全局鉴权一处声明全站生效，新增接口自动受保护。
- `/health` 与登录接口必须公开：把它们放独立路由器且不挂全局，或应用级不挂、改路由器级分域挂。
- 请求日志/耗时统计做全局依赖，比每个接口手写埋点可靠；但日志类更适合中间件（39 节），按需选。
- 分层规划先于编码：公开组、用户组、admin 组三层校验强度不同，路由器划分就是权限划分。

## 一问一答

1. 全局依赖对未单独声明的接口生效吗？
2. 全局鉴权时登录接口怎么办？
3. 全局、路由器、接口三层依赖的执行顺序？

<details><summary>答案</summary>

1. 生效，应用级依赖管全部接口。
2. 拆到不受全局管的路由器/应用，或改用分域路由器级依赖，别在依赖里按路径硬放行。
3. 自外向内：全局 → 路由器 → 接口装饰器 → 参数依赖链。

</details>

## 总结

- 写法：`app = FastAPI(dependencies=[Depends(verify_token)])`，未单独声明的接口也受它管，不怕漏加。
- 执行层级自外向内：全局 → 路由器 → 接口装饰器 → 参数依赖链，任一抛错短路。
- 典型用途：全站鉴权、请求日志、租户解析、维护模式、统一限流。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-global-dependencies/ 下一节 33 讲 yield 依赖的资源释放。
