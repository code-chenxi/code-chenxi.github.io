---
title: "装饰器中的依赖"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 33
slug: stage1-brief-31-dependencies-dependencies-in-path-operation-decorators
summary: "只校验、不要返回值的依赖放进装饰器 dependencies=[...] 列表，接口签名保持干净，校验照常拦截。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 31-dependencies-dependencies-in-path-operation-decorators</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/">https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/</a></small>

**只校验、不要返回值的依赖放进装饰器 `dependencies=[...]` 列表**，接口签名保持干净，校验照常拦截。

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

- 工具管理、会话删除等敏感接口加装饰器校验，不污染业务签名。
- admin 组接口用路由器级依赖统一拦，新增接口自动受保护，不怕漏加。
- 需要当前用户数据的接口仍用参数依赖；只判放行的用装饰器，两者可同接口并存。
- 校验错误码保持一致：凭证问题 401/403 按 30 节分工，别每个依赖自创。

## 一问一答

1. 装饰器依赖与参数依赖的核心区别？
2. 列表里第一个依赖抛错，第二个还执行吗？
3. 路由器级 dependencies 管哪些接口？

<details><summary>答案</summary>

1. 装饰器依赖返回值被丢弃、纯校验；参数依赖把返回值注入接口使用。
2. 不执行，抛错即短路，接口函数也不执行。
3. 该路由器下全部接口，共享同一组校验。

</details>

## 总结

- 写法：`@app.get("/items/", dependencies=[Depends(verify_token), Depends(verify_key)])`，列表里可放多个。
- 执行顺序：按列表顺序依次跑，任一抛 `HTTPException` 立即短路，后面的依赖与接口函数都不执行。
- 与参数依赖的区别：参数依赖把返回值注入接口。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/dependencies-dependencies-in-path-operation-decorators/ 下一节 32 把依赖提到应用全局。
