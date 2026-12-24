---
title: "元数据与文档地址：把 API 文档做专业"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 48
slug: stage1-detail-46-metadata
summary: "FastAPI(...) 的参数决定 OpenAPI 文档的门面：标题、描述、版本、联系方式，以及 /docs、/redoc、/openapi.json 三个地址的开关。文档是给调用方看的合同，元数据写全能省大量沟通；"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 46-metadata</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/metadata/">https://fastapi.tiangolo.com/tutorial/metadata/</a></small>

`FastAPI(...)` 的参数决定 OpenAPI 文档的门面：标题、描述、版本、联系方式，以及 `/docs`、`/redoc`、`/openapi.json` 三个地址的开关。
文档是给调用方看的合同，元数据写全能省大量沟通；生产环境则要考虑是否关掉文档入口。

## 本节目标

- 能配 title/description/openapi_tags
- 知道元数据只影响文档展示

## 核心要点速览

- **title/version 必写**：`FastAPI(title="Agent API", version="0.1.0")`，显示在文档页顶部并写入 OpenAPI 的 info 段。
- **description 支持 Markdown**：长描述用 Markdown 写清认证方式、限流、错误码约定，文档页直接渲染。
- **summary 一句话定位**：`summary` 是短句版介绍，与长 description 并存，工具生成客户端时也会用到。
- **openapi_tags 给分组加说明**：定义每个 tag 的描述甚至外部文档链接，`/docs` 里分组标题下显示说明，不只是光秃秃的分组名。
- **contact/license/terms**：联系人、许可证、服务条款写进元数据，对外发布的 API 显得正规，内部项目也可省略。
- **文档地址可改可关**：`docs_url="/api-docs"` 改路径；`docs_url=None, redoc_url=None, openapi_url=None` 全关，生产环境防接口结构裸奔。
- **路由级 summary/description**：每个路由可写 `summary`、`description`、`deprecated=True`，文档里逐接口说明，废弃接口有醒目标记。
- **openapi.json 是机器合同**：前端代码生成、接口测试、网关导入都吃这份 JSON；元数据质量直接影响生成物质量。

## 分段学

### 代码骨架

先看骨架，再逐节拆解。

```python
from fastapi import FastAPI

tags_metadata = [
    {"name": "agent", "description": "对话与工具调用"},
    {"name": "system", "description": "健康检查等系统接口"},
]

app = FastAPI(
    title="Agent Starter API",
    summary="Mock Agent 演示服务",
    description="## 说明\n- 先调 /token 登录\n- 请求头带 Bearer token",
    version="0.1.0",
    openapi_tags=tags_metadata,
    contact={"name": "维护者", "email": "dev@example.com"},
)

@app.get("/health", tags=["system"], summary="健康检查")
async def health():
    return {"status": "ok"}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi import FastAPI<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">tags_metadata = [</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;{&quot;name&quot;: &quot;agent&quot;, &quot;description&quot;: &quot;对话与工具调用&quot;},<br>
&nbsp;&nbsp;&nbsp;&nbsp;{&quot;name&quot;: &quot;system&quot;, &quot;description&quot;: &quot;健康检查等系统接口&quot;},<br>
]<br>
<br>
app = FastAPI(<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">title=&quot;Agent Starter API&quot;</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;summary=&quot;Mock Agent 演示服务&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;description=&quot;## 说明\n- 先调 /token 登录\n- 请求头带 Bearer token&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;version=&quot;0.1.0&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">openapi_tags=tags_metadata</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;contact={&quot;name&quot;: &quot;维护者&quot;, &quot;email&quot;: &quot;dev@example.com&quot;},<br>
)<br>
<br>
@app.get(&quot;/health&quot;, tags=[&quot;system&quot;], summary=&quot;健康检查&quot;)<br>
async def health():<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;status&quot;: &quot;ok&quot;}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">tags_metadata</b>：每个 tag 的说明集中声明，/docs 分组带描述。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">title/summary/description</b>：应用元数据只影响文档展示，description 支持 Markdown。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">openapi_tags</b>：把 tag 说明挂到 app，接口用 tags=[...] 对号入座。</span></div></div>
</div>

### FastAPI 构造参数一览

常用参数：`title`、`summary`、`description`、`version`、`terms_of_service`、`contact`（name/url/email）、`license_info`（name/url）、`openapi_tags`。它们全部进入 OpenAPI 的 `info` 段。description 支持 Markdown，可以写标题、列表、代码块，把认证、分页、错误格式等全局约定写在一处。

### 三个文档地址

- `/docs`：Swagger UI，可在线试调，开发期主力。
- `/redoc`：ReDoc，只读排版，长文档阅读体验好。
- `/openapi.json`：机器可读的完整描述，代码生成与工具导入用。

三者都可改路径或设 None 关闭。注意只关 `/docs` 不关 `openapi_url` 等于没关——结构照样能从 JSON 拿到。生产是否关闭看场景：内部服务加了认证可保留，对公网的服务通常关闭或加访问控制。

### openapi_tags：分组说明

```python
tags_metadata = [
    {"name": "agent", "description": "对话与工具调用",
     "externalDocs": {"description": "事件格式约定", "url": "https://example.com/docs"}},
    {"name": "system", "description": "健康检查"},
]
app = FastAPI(openapi_tags=tags_metadata)
```

路由的 `tags=["agent"]` 与这里的 name 对应。42 节拆 router 时 tags 写在 router 上，元数据说明集中在组装层定义，分工清晰。

### 路由级文档字段

路由装饰器可加 `summary`（短标题）、`description`（长说明，也可用函数 docstring 代替）、`response_description`（响应说明）、`deprecated=True`。函数 docstring 会自动成为 description——写好 docstring 等于写好文档，这是 FastAPI 的便利之一。summary 缺省时由函数名生成，正式接口建议手写。

### 版本管理与元数据

`version` 是 API 文档版本，与代码版本、URL 版本（/api/v1）是不同概念，但应保持可对应：发版时同步 bump。调用方报 bug 时先问 version，能快速定位其对接的是哪一版合同。配合 42 节的 prefix 叠加，新旧版本可并存过渡，旧版路由标 deprecated 并在 description 写下线时间。

### 示例验证点

示例验证：`/openapi.json` 的 info 含标题、版本、联系人；tags 分组说明存在；废弃接口在 OpenAPI 中带 `deprecated: true`；另一个关闭文档的 app 访问 `/docs` 与 `/openapi.json` 均 404。

### 常见坑

- 只关 docs_url 不关 openapi_url，接口结构仍可从 JSON 获取。
- description 里写真实密钥、内网地址等敏感信息，文档页全公开。
- version 从不更新，调用方无从判断对接版本。
- tags 名字与 openapi_tags 的 name 对不上，分组说明不生效。

### 官方示意图

![元数据在自动文档中的展示](/post-images/fastapi-official/46-metadata-image01.png)

<small>图：元数据在自动文档中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/metadata/](https://fastapi.tiangolo.com/tutorial/metadata/)</small>

![tags 元数据在文档中的展示](/post-images/fastapi-official/46-metadata-image02.png)

<small>图：tags 元数据在文档中的展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/metadata/](https://fastapi.tiangolo.com/tutorial/metadata/)</small>

## 项目对照（agent-starter）

agent-starter 元数据落地方案：title=「Agent Starter API」，description 写三件事——认证流程（/token + Bearer）、
流式事件格式（type 字段约定）、错误响应格式（detail 字段）。openapi_tags 按 auth/agent/conversations/system 四组写说明。本地开发开文档，部署到公网时用环境变量控制是否关闭三件套。

## 一问一答

1. 关文档要关哪三个参数？
2. 函数 docstring 在文档里起什么作用？
3. version 与 URL 里的 v1 关系？

<details><summary>答案</summary>

1. docs_url、redoc_url、openapi_url 全设 None。
2. 自动成为该接口的 description。
3. 不同概念但应可对应，发版同步更新。

</details>

## 总结

- **title/version 必写**：`FastAPI(title="Agent API", version="0.1.0")`，显示在文档页顶部并写入 OpenAPI 的 info 段。
- **description 支持 Markdown**：长描述用 Markdown 写清认证方式、限流、错误码约定，文档页直接渲染。
- **summary 一句话定位**：`summary` 是短句版介绍，与长 description 并存，工具生成客户端时也会用到。
