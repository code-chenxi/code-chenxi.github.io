---
title: "Cookie 参数"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 15
slug: stage1-detail-13-cookie-params
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/cookie-params/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 13-cookie-params</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/cookie-params/">https://fastapi.tiangolo.com/tutorial/cookie-params/</a></small>

读请求 Cookie 和读查询参数一样简单：`Annotated[str | None, Cookie()] = None`。区别只在数据来源是 Cookie 头而非 URL。

## 本节目标

- 能用 Cookie() 读可选 Cookie
- 知道 Cookie 不可信需服务端查证
- 知道写 Cookie 在进阶主题

## 核心要点速览

- **`Cookie()` 标注参数来源是 Cookie**：`session_id: Annotated[str | None, Cookie()] = None`，不写 Cookie() 会被当查询参数。
- **Cookie 参数通常设可选**：浏览器可能没带，默认 None 后在函数里判断，没登录就走匿名或 401。
- **必填 Cookie 缺失返回 422**，但认证场景更推荐自己判断后抛 401，语义更准。
- **校验规则同构**：Cookie(min_length=...)、pattern 等与 Query 一致，Annotated 模式不变。
- **写 Cookie 不在这一节**：响应里 Set-Cookie 用 Response.set_cookie（进阶第7节），本节只读。
- **Cookie 适合会话标识、偏好设置**；API 令牌更常见放 Authorization 头（安全章节），别混用。

## 分段学

### 读取与可选处理

浏览器把 Cookie 放在 Cookie 头里以 name=value; name2=value2 形式发送，FastAPI 解析后按参数名匹配。

参数名与 Cookie 名不一致时用 Cookie(alias='session-id') 映射，和 Query alias 同理。

多个 Cookie 参数逐个声明即可；成组时用 Cookie 模型（第15节）。

### 校验与安全注意

Cookie 值来自客户端，可被篡改：会话 id 要在服务端查证，不能因为带了就信任其内容。

敏感 Cookie 应设 HttpOnly（防 JS 读取）、Secure（仅 HTTPS）、SameSite（防 CSRF），这些在 set_cookie 时配置。

校验 pattern 只能挡格式，挡不住伪造，认证逻辑必须服务端验证。

```python
session_id: Annotated[str | None, Cookie()] = None
# 拿到后去服务端会话表查证, 不能直接信任
```

### 与 Header 的关系

Cookie 本质是特殊的请求头，FastAPI 单独给 Cookie() 是为了语义清晰和文档正确分类。

读普通头用 Header()（下一节），读 Cookie 用 Cookie()，不要用 Header 硬读 Cookie 头。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from typing import Annotated
from fastapi import Cookie

@app.get("/me")
def me(session_id: Annotated[str | None, Cookie()] = None):
    return {"session_id": session_id, "logged_in": session_id is not None}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Cookie<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.get(&quot;/me&quot;)</span><br>
def me(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">session_id: Annotated[str | None, Cookie()] = None</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;session_id&quot;: session_id, <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">&quot;logged_in&quot;: session_id is not None</span>}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Annotated[str | None, Cookie()] = None</b>：从 Cookie 头取 session_id，没带就是 None，不报错。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">logged_in 判断</b>：有没有会话 Cookie 一眼判断登录态。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">@app.get(&quot;/me&quot;)</b>：浏览器会自动带上同域 Cookie，前端不用手动塞。</span></div></div>
</div>

### 常见坑

- 忘了 Cookie() 参数变查询参数。
- 信任 Cookie 内容不做服务端查证。
- 必填 Cookie 缺失给 422 而非 401，语义错位。
- 把 API 令牌塞 Cookie 又不设 HttpOnly/SameSite。

## 项目对照（agent-starter）

- Agent 若做网页版登录态，会话 id 放 Cookie 里随请求自动带上，接口用 Cookie() 读。
- 用户偏好如主题、默认模型可存 Cookie，接口读出来决定默认行为。
- 纯 API 调用（curl/程序）不带 Cookie，所以 /agent 本身别依赖 Cookie 才能工作。

## 一问一答

1. 不写 Cookie() 会怎样？
   <details><summary>看答案</summary>
   参数被当查询参数，从 URL 取值，Cookie 里传了也不生效。
   </details>
2. Cookie 参数为什么通常可选？
   <details><summary>看答案</summary>
   客户端可能没带；设默认 None 后业务层决定匿名还是 401。
   </details>
3. 怎么写 Cookie 给浏览器？
   <details><summary>看答案</summary>
   响应对象 set_cookie，进阶主题；本节只读。
   </details>

## 总结

- **`Cookie()` 标注参数来源是 Cookie**：`session_id: Annotated[str | None, Cookie()] = None`，不写 Cookie() 会被当查询参数。
- **Cookie 参数通常设可选**：浏览器可能没带，默认 None 后在函数里判断，没登录就走匿名或 401。
- **必填 Cookie 缺失返回 422**，但认证场景更推荐自己判断后抛 401，语义更准。

- [ ] 能用 Cookie() 读可选 Cookie
- [ ] 知道 Cookie 不可信需服务端查证
- [ ] 知道写 Cookie 在进阶主题
