---
title: "Cookie 参数模型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 17
slug: stage1-detail-15-cookie-param-models
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/cookie-param-models/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 15-cookie-param-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/cookie-param-models/">https://fastapi.tiangolo.com/tutorial/cookie-param-models/</a></small>

Cookie 一多同样收进模型：`Annotated[Cookies, Cookie()]`，和查询参数模型（第7节）完全同构，只是来源换成 Cookie。

## 本节目标

- 能定义并注入 Cookie 模型
- 知道 extra 策略与查询模型的差异原因

## 核心要点速览

- **Cookie 模型 = BaseModel + `Annotated[Model, Cookie()]`**，字段即 Cookie 名，默认值即缺失时的取值。
- **`extra='forbid'` 在 Cookie 模型上要慎用**：浏览器会带一堆无关 Cookie（统计、广告），forbid 会把正常请求全 422。
- **字段约束照常可用**：Field(pattern=...) 校验会话 id 格式等。
- **模型复用**：多个接口共用同一组 Cookie（会话+主题+语言），定义一次处处注入。
- **与查询模型的区别只有来源**：Query() 换 Cookie()，其余写法、校验、文档生成一致。

## 分段学

### 定义与注入

字段名对应 Cookie 名，带连字符的 Cookie 名用 Field(alias='session-id') 映射。

默认值处理缺失：无 Cookie 时模型用默认值组装成功，不会 422（除非字段必填无默认值）。

函数里 cookies.字段 属性访问，model_dump() 转 dict。

### extra 策略的差异

查询参数是调用方显式拼的，forbid 能抓拼写错误；Cookie 是浏览器自动带的集合，成分不可控，默认忽略多余才是对的。

同理 Header 模型（下一节）也不能 forbid，浏览器头一大堆。

记住原则：来源越不可控，extra 越要宽容。

```python
class SessionCookies(BaseModel):
    # 不要 extra='forbid': 浏览器会带无关 Cookie
    session_id: str | None = None
```

### 复用场景

登录态相关接口共用会话 Cookie 模型；偏好相关接口共用偏好模型；也可合并成一个大模型。

模型即契约：前端种 Cookie 时对照模型字段名和格式，不会种错名。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from typing import Annotated
from fastapi import Cookie
from pydantic import BaseModel

class SessionCookies(BaseModel):
    session_id: str | None = None
    theme: str = "light"
    lang: str = "zh"

@app.get("/me")
def me(cookies: Annotated[SessionCookies, Cookie()]):
    return cookies.model_dump()
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Cookie<br>
from pydantic import BaseModel<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class SessionCookies(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;session_id: str | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">theme: str = &quot;light&quot;</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;lang: str = &quot;zh&quot;<br>
<br>
@app.get(&quot;/me&quot;)<br>
def me(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">cookies: Annotated[SessionCookies, Cookie()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return cookies.model_dump()
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">class SessionCookies(BaseModel)</b>：多个 Cookie 打包成模型，一处声明多处复用。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">theme 默认 light</b>：Cookie 没带这个键就用默认值，不必全必填。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">Annotated[模型, Cookie()]</b>：整个模型从 Cookie 组装，字段名对应 Cookie 名。</span></div></div>
</div>

### 常见坑

- Cookie 模型开 extra='forbid' 误杀请求。
- 字段必填无默认值，匿名请求 422。
- Cookie 名连字符没用 alias 映射。

### 官方示意图

![Cookie 参数模型在 /docs 中的展示](/post-images/fastapi-official/15-cookie-param-models-image01.png)

<small>图：Cookie 参数模型在 /docs 中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/cookie-param-models/](https://fastapi.tiangolo.com/tutorial/cookie-param-models/)</small>

## 项目对照（agent-starter）

- 网页版 Agent 的会话、主题、语言三个 Cookie 收成 SessionCookies 模型，各接口统一注入。
- 切记别对 Cookie 模型开 extra='forbid'，浏览器杂 Cookie 会误伤。
- 模型字段给默认值，匿名访问（无 Cookie）也能正常走默认主题/语言。

## 一问一答

1. Cookie 模型怎么注入？
   <details><summary>看答案</summary>
   Annotated[模型类, Cookie()]。
   </details>
2. 为什么 Cookie 模型慎用 extra='forbid'？
   <details><summary>看答案</summary>
   浏览器会带无关 Cookie，forbid 会误杀正常请求。
   </details>
3. 和查询参数模型的区别？
   <details><summary>看答案</summary>
   只有来源标注不同（Cookie() vs Query()），其余同构。
   </details>

## 总结

- **Cookie 模型 = BaseModel + `Annotated[Model, Cookie()]`**，字段即 Cookie 名，默认值即缺失时的取值。
- **`extra='forbid'` 在 Cookie 模型上要慎用**：浏览器会带一堆无关 Cookie（统计、广告），forbid 会把正常请求全 422。
- **字段约束照常可用**：Field(pattern=...) 校验会话 id 格式等。

- [ ] 能定义并注入 Cookie 模型
- [ ] 知道 extra 策略与查询模型的差异原因
