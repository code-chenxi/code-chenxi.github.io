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

## 核心要点速览

- 写法：`@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])`，列表里可放多个。
- 执行顺序：按列表顺序依次跑，任一抛 `HTTPException` 立即短路，后面的依赖与接口函数都不执行。
- 与参数依赖的区别：参数依赖把返回值注入接口；装饰器依赖返回值被丢弃，纯为副作用（校验、日志、限流）。
- **需要返回值就别放装饰器**：当前用户对象这类要用的数据，仍写参数依赖（28/30 节）。
- 依赖函数的参数规则不变：照样声明 `Header/Query`，校验失败回对应错误码，参数进 OpenAPI 文档。
- 路由器级同理：`APIRouter(prefix="/admin", dependencies=[...])`，组内接口共享校验，不必逐个声明。
- 三个层级别混：接口装饰器管单个、路由器管一组、应用全局管全部（32 节）。
- 典型用途：token/key 双头校验、IP 白名单、请求日志、维护模式开关。
- 类比 Spring：像方法上的 `@PreAuthorize` 注解，只管放行与否、不传数据。

## 分段学

### 为什么需要装饰器依赖

有些依赖只负责放行判断：token 对不对、key 对不对、IP 在不在白名单。返回值没人用，若写成参数依赖，接口签名里会多出用不上的参数，还容易被误以为业务需要它。
装饰器写法把这类校验声明在接口头上：

```python
def verify_token(x_token: Annotated[str | None, Header()] = None):
    if x_token != "secret-token":
        raise HTTPException(status_code=403, detail="X-Token header invalid")

def verify_key(x_key: Annotated[str | None, Header()] = None):
    if x_key != "secret-key":
        raise HTTPException(status_code=403, detail="X-Key header invalid")

@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])
def list_items():
    return [{"name": "item-1"}]
```

类比 Spring：像方法上的 `@PreAuthorize`，只管放行不传数据。接口签名只剩业务参数，一眼看清接口要什么。

### 执行顺序与短路

- 列表按顺序执行：先 verify_token 再 verify_key，示例验证只有 token 时被第二个依赖拦下并报 X-Key 错误。
- 任一依赖抛 `HTTPException` 立即短路：后续依赖与接口函数都不执行，错误直接返回。
- 依赖参数规则不变：Header/Query 声明、校验、进 OpenAPI 文档都照常，调用方在文档里能看到要带哪些头。
- 与参数依赖同接口并存时，框架统一解析依赖树；同一依赖多处出现仍走缓存只执行一次（30 节）。

### 与参数依赖的分工

- **要数据**（当前用户、分页参数、数据库连接）：参数依赖，返回值注入使用。
- **只要放行**（校验、限流、日志、维护开关）：装饰器依赖，返回值丢弃。
- 拿不准时问一句：接口函数体里会用到这个值吗？会就参数，不会就装饰器。
- 反模式：装饰器依赖里把结果塞进全局变量给接口读——并发串话且隐蔽，要传数据就老老实实走参数。

### 路由器级依赖

一组接口共享校验时，声明在路由器上：

```python
router = APIRouter(prefix="/admin", dependencies=[Depends(verify_token)])

@router.get("/stats")
def stats():
    return {"users": 2}

app.include_router(router)
```

组内每个接口自动带上校验，新增接口不怕漏加。层级关系：应用全局（32 节）管全部，路由器管一组，接口装饰器管单个；三层可叠加，执行顺序自外向内。
这也是大型应用拆分（42 节 APIRouter）的基础：按域分路由器，每组带自己的校验与标签。

### 常见坑

- **要返回值却放装饰器**：值被丢弃，接口里拿不到，改参数依赖。
- **顺序依赖没想清**：便宜的校验放前面先短路，贵的查库校验放后面，省资源。
- **路由器级与接口级重复声明同一依赖**：缓存会去重执行，但代码冗余，留一层即可。
- **把校验写成中间件硬拦所有路径**：粒度太粗，依赖分层更精确（中间件是 39 节主题）。

### 文档里长什么样

装饰器依赖的参数会出现在接口的 OpenAPI 描述中：`/items/` 的文档里能看到 `X-Token` 与 `X-Key` 两个必填头，调用方照文档带头即可。
但依赖本身「为什么校验」文档不会自动说明，summary/description 里应写清所需凭证与失败码（25 节配置），避免调用方只看到头名不知道去哪拿。

### 看图学示例

```python
def verify_token(x_token: Annotated[str | None, Header()] = None):
    if x_token != "secret-token":
        raise HTTPException(status_code=403, detail="X-Token header invalid")

def verify_key(x_key: Annotated[str | None, Header()] = None):
    if x_key != "secret-key":
        raise HTTPException(status_code=403, detail="X-Key header invalid")

@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])
def list_items():
    return [{"name": "item-1"}]
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">dependencies=[...]</b>：只做校验、不需要返回值的依赖写装饰器里，接口签名保持干净。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">校验失败抛 403</b>：依赖里抛异常，接口函数根本不会执行。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">list_items() 无参</b>：依赖返回值被丢弃，只借它的校验副作用。</span></div></div>
</div>

## 项目对照（agent-starter）

- 敏感操作接口（删除会话、改工具配置）加装饰器校验，业务签名不被污染。
- admin 组用路由器级依赖统一拦，配合 30 节的权限层子依赖做角色判断。
- `/agent` 若只需校验配额放行用装饰器；需要当前用户数据做个性化时用参数依赖，两者按需组合。
- 错误码保持分工一致：凭证无效与权限不足按 30 节规则，别每个依赖自创一套。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/

## 总结

- 写法：`@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])`，列表里可放多个。
- 执行顺序：按列表顺序依次跑，任一抛 `HTTPException` 立即短路，后面的依赖与接口函数都不执行。
- 与参数依赖的区别：参数依赖把返回值注入接口。

- [ ] 能写双头校验的装饰器依赖并验证短路顺序。
- [ ] 能说清装饰器依赖与参数依赖的分工标准。
- [ ] 能用路由器级 dependencies 保护一组接口。
- [ ] 运行示例，确认无头、单头、双头、路由器四组断言通过。
