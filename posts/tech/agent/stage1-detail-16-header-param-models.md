---
title: "请求头参数模型"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 18
slug: stage1-detail-16-header-param-models
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/header-param-models/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 16-header-param-models</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/header-param-models/">https://fastapi.tiangolo.com/tutorial/header-param-models/</a></small>

请求头成组出现时收进模型：`Annotated[Headers, Header()]`。与 Cookie 模型同构，注意头名下划线转换在模型字段上同样生效。

## 本节目标

- 能定义并注入 Header 模型
- 知道与单参数的取舍和 extra 策略

## 核心要点速览

- **Header 模型 = BaseModel + `Annotated[Model, Header()]`**，字段即头名（下划线转连字符）。
- **同样慎用 extra='forbid'**：浏览器/代理会带大量标准头，forbid 必误杀。
- **字段默认值处理缺失头**：追踪 ID 可选、User-Agent 可选，都给 None 默认。
- **约束照常**：Field(min_length=...) 校验 API Key 格式等。
- **复用价值**：追踪+鉴权+客户端信息一组头，多个接口共用同一模型，日志字段统一。

## 分段学

### 定义与注入

字段名下划线转连字符匹配头名；特殊头名用 Field(alias=...) 精确指定。

全部字段给默认值时，模型在无任何自定义头时也能组装成功。

model_dump() 输出字段名版 dict，适合直接进日志结构。

### 与单参数 Header 的取舍

只读一个头用单参数更直白；三个以上成组、要复用、要统一日志字段时用模型。

模型多一层间接，跳转看定义才知道有哪些头，命名要自解释（如 TraceHeaders）。

鉴权头建议从模型里拆出走安全依赖，职责分离。

```python
class TraceHeaders(BaseModel):
    x_request_id: str | None = None   # X-Request-Id
    user_agent: str | None = None     # User-Agent
```

### 日志与追踪实践

request_id 缺失时服务端生成一个并回写响应头，客户端报错时报这个 id 就能定位日志。

客户端版本头帮助判断问题是否集中在某个版本，灰度发布时尤其有用。

头模型是把「每个接口都要读的元数据」标准化的手段，和依赖注入（第28节）配合更佳。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from typing import Annotated
from fastapi import Header
from pydantic import BaseModel

class TraceHeaders(BaseModel):
    x_request_id: str | None = None
    user_agent: str | None = None
    x_client_version: str | None = None

@app.get("/ping")
def ping(headers: Annotated[TraceHeaders, Header()]):
    return headers.model_dump()
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Header<br>
from pydantic import BaseModel<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">class TraceHeaders(BaseModel):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;x_request_id: str | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;user_agent: str | None = None<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">x_client_version: str | None = None</span><br>
<br>
@app.get(&quot;/ping&quot;)<br>
def ping(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">headers: Annotated[TraceHeaders, Header()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return headers.model_dump()
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">class TraceHeaders(BaseModel)</b>：追踪相关请求头打包成模型，接口签名只剩一个参数。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">x_client_version</b>：对应 X-Client-Version，可选头给默认值 None。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">Annotated[模型, Header()]</b>：模型从请求头组装，下划线自动转连字符匹配。</span></div></div>
</div>

### 常见坑

- extra='forbid' 误杀带标准头的请求。
- 字段必填导致裸调 422。
- 把鉴权逻辑塞进头模型校验，职责混乱。

### 官方示意图

![必填请求头在 /docs 中的展示](/post-images/fastapi-official/16-header-param-models-image01.png)

<small>图：必填请求头在 /docs 中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/header-param-models/](https://fastapi.tiangolo.com/tutorial/header-param-models/)</small>

## 项目对照（agent-starter）

- 给所有接口统一注入 TraceHeaders，日志里固定带 request_id 和客户端版本，排查问题有据可查。
- X-API-Key 若做简单鉴权可放进头模型并校验格式，正式鉴权走安全章节依赖。
- 头模型字段全可选，保证 curl 裸调不带头也能通。

## 一问一答

1. Header 模型字段 x_request_id 匹配哪个头？
   <details><summary>看答案</summary>
   X-Request-Id，转换规则与单参数一致。
   </details>
2. 为什么不能 extra='forbid'？
   <details><summary>看答案</summary>
   请求会带大量标准头，forbid 会误杀。
   </details>
3. 与 Cookie 模型的区别？
   <details><summary>看答案</summary>
   来源标注 Header() vs Cookie()，其余同构。
   </details>

## 总结

- **Header 模型 = BaseModel + `Annotated[Model, Header()]`**，字段即头名（下划线转连字符）。
- **同样慎用 extra='forbid'**：浏览器/代理会带大量标准头，forbid 必误杀。
- **字段默认值处理缺失头**：追踪 ID 可选、User-Agent 可选，都给 None 默认。

- [ ] 能定义并注入 Header 模型
- [ ] 知道与单参数的取舍和 extra 策略
