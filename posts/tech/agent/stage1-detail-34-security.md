---
title: "安全总览"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 36
slug: stage1-detail-34-security
summary: "能区分认证与授权，以及 401/403 的分工。认清 OAuth2 密码模式、HTTP Bearer、API Key 三种方案的形态与选型。理解框架负责解析与文档、校验逻辑自己写的边界。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 34-security</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security/">https://fastapi.tiangolo.com/tutorial/security/</a></small>

## 本节目标

- 能区分认证与授权，以及 401/403 的分工。
- 认清 OAuth2 密码模式、HTTP Bearer、API Key 三种方案的形态与选型。
- 理解框架负责解析与文档、校验逻辑自己写的边界。

<details>
<summary>核心要点速览</summary>

- 认证（你是谁）与授权（你能干什么）分开：先验身份得当前用户，再判权限，401 与 403 分工同 30 节。
- **OAuth2 密码模式**：`OAuth2PasswordBearer(tokenUrl="login")`，登录接口收表单发 token，后续请求带 `Authorization: Bearer <token>`，文档出现 Authorize 按钮。
- **HTTP Bearer**：`HTTPBearer()` 只解析 Bearer 头、不绑定登录流程，注入的是凭证对象，token 在 `.credentials`。
- **API Key**：`APIKeyHeader(name="X-API-Key")` 自定义头，适合服务间调用，简单但无用户身份概念。
- 方案对象本身是依赖：`token: Annotated[str, Depends(oauth2_scheme)]`，无凭证时框架自动 401 并带 `WWW-Authenticate`。
- `Security()` 与 `Depends()` 相近，但可声明 `scopes` 权限范围，进阶章节展开。
- 方案登记进 OpenAPI 的 `securitySchemes`，文档据此生成授权 UI，调用方知道怎么带凭证。
- 框架只管解析与文档，**验 token 真伪、查用户、判权限仍是你的代码**（35–38 节）。
- 密码与 token 底线：密码存慢哈希、token 有过期、传输走 HTTPS、凭证不进日志。

</details>

## 官方教程原文

> 以下正文完整采用 FastAPI 官方中文教程对应页，顺序、文字、代码、提示与图片以官方为准。来源：[FastAPI 官方文档（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/security/)。增补内容单独标注，不与官方混排。

有许多方法可以处理安全性、身份认证和授权等问题。

而且这通常是一个复杂而「困难」的话题。

在许多框架和系统中，仅处理安全性和身份认证就会花费大量的精力和代码（在许多情况下，可能占编写的所有代码的 50％ 或更多）。

**FastAPI** 提供了多种工具，可帮助你以标准的方式轻松、快速地处理**安全性**，而无需研究和学习所有的安全规范。

但首先，让我们来看一些小的概念。

### 赶时间

如果你不关心这些术语，而只需要*立即*通过基于用户名和密码的身份认证来增加安全性，请跳转到接下来的章节。

### OAuth2

OAuth2是一个规范，它定义了几种处理身份认证和授权的方法。

它是一个相当广泛的规范，涵盖了一些复杂的使用场景。

它包括了使用「第三方」进行身份认证的方法。

这就是所有带有「使用 Facebook，Google，X (Twitter)，GitHub 登录」的系统背后所使用的机制。

#### OAuth 1

有一个 OAuth 1，它与 OAuth2 完全不同，并且更为复杂，因为它直接包含了有关如何加密通信的规范。

如今它已经不是很流行，没有被广泛使用了。

OAuth2 没有指定如何加密通信，它期望你为应用程序使用 HTTPS 进行通信。

> **提示**
>
> 在有关**部署**的章节中，你将了解如何使用 Traefik 和 Let's Encrypt 免费设置 HTTPS。

### OpenID Connect

OpenID Connect 是另一个基于 **OAuth2** 的规范。

它只是扩展了 OAuth2，并明确了一些在 OAuth2 中相对模糊的内容，以尝试使其更具互操作性。

例如，Google 登录使用 OpenID Connect（底层使用OAuth2）。

但是 Facebook 登录不支持 OpenID Connect。它具有自己的 OAuth2 风格。

#### OpenID（非「OpenID Connect」）

还有一个「OpenID」规范。它试图解决与 **OpenID Connect** 相同的问题，但它不是基于 OAuth2。

因此，它是一个完整的附加系统。

如今它已经不是很流行，没有被广泛使用了。

### OpenAPI

OpenAPI（以前称为 Swagger）是用于构建 API 的开放规范（现已成为 Linux Foundation 的一部分）。

**FastAPI** 基于 **OpenAPI**。

这就是使多个自动交互式文档界面，代码生成等成为可能的原因。

OpenAPI 有一种定义多个安全「方案」的方法。

通过使用它们，你可以利用所有这些基于标准的工具，包括这些交互式文档系统。

OpenAPI 定义了以下安全方案：

- `apiKey`：一个特定于应用程序的密钥，可以来自：
  - 查询参数。
  - 请求头。
  - cookie。
- `http`：标准的 HTTP 身份认证系统，包括：
  - `bearer`: 一个值为 `Bearer` 加令牌字符串的 `Authorization` 请求头。这是从 OAuth2 继承的。
  - HTTP Basic 认证方式。
  - HTTP Digest，等等。
- `oauth2`：所有的 OAuth2 处理安全性的方式（称为「流程」）。 *以下几种流程适合构建 OAuth 2.0 身份认证的提供者（例如 Google，Facebook，X (Twitter)，GitHub 等）： * `implicit` * `clientCredentials` * `authorizationCode`
  - 但是有一个特定的「流程」可以完美地用于直接在同一应用程序中处理身份认证：
    - `password`：接下来的几章将介绍它的示例。
- `openIdConnect`：提供了一种定义如何自动发现 OAuth2 身份认证数据的方法。
  - 此自动发现机制是 OpenID Connect 规范中定义的内容。

> **提示**
>
> 集成其他身份认证/授权提供者（例如Google，Facebook，X (Twitter)，GitHub等）也是可能的，而且较为容易。
>
> 最复杂的问题是创建一个像这样的身份认证/授权提供程序，但是 **FastAPI** 为你提供了轻松完成任务的工具，同时为你解决了重活。

### **FastAPI** 实用工具

FastAPI 在 `fastapi.security` 模块中为每个安全方案提供了几种工具，这些工具简化了这些安全机制的使用方法。

在接下来的章节中，你将看到如何使用 **FastAPI** 所提供的这些工具为你的 API 增加安全性。

而且你还将看到它如何自动地被集成到交互式文档系统中。

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi.security import APIKeyHeader, HTTPBearer, OAuth2PasswordBearer<br>
<br>
oauth2_scheme = <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">OAuth2PasswordBearer(tokenUrl=&quot;login&quot;)</span><br>
bearer_scheme = <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">HTTPBearer()</span><br>
api_key_scheme = <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">APIKeyHeader(name=&quot;X-API-Key&quot;)</span><br>
<br>
@app.get(&quot;/me/oauth2&quot;)<br>
def me_oauth2(<span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">token: Annotated[str, Depends(oauth2_scheme)]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return check_token(token)   # 校验逻辑自己写，38 节换 JWT<br>
<br>
@app.get(&quot;/me/api-key&quot;)<br>
def me_api_key(key: Annotated[str, Depends(api_key_scheme)]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;...
</div>

## 项目对照（agent-starter）（增补）

- 当前 `/agent` 无鉴权，只适合本地演示；对外前按 OAuth2 + JWT 路线加登录与当前用户，配额与工具权限建在身份之上。
- 若 Agent 被其他服务调用，另开 API Key 通道并限权限范围，别把用户 token 当服务凭证混用。
- 工具授权分层：只读工具登录可用，写操作工具加权限层依赖（30 节），高危工具再加确认流程。
- 本节示例的 `check_token` 是演示校验，38 节换成 JWT 验签后才是正式形态。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

官方链接：https://fastapi.tiangolo.com/tutorial/security/

## 总结

- 认证（你是谁）与授权（你能干什么）分开：先验身份得当前用户，再判权限，401 与 403 分工同 30 节。
- **OAuth2 密码模式**：`OAuth2PasswordBearer(tokenUrl="login")`，登录接口收表单发 token，后续请求带 `Authorization: Bearer <token>`，文档出现 Authorize 按钮。
- **HTTP Bearer**：`HTTPBearer()` 只解析 Bearer 头、不绑定登录流程，注入的是凭证对象，token 在 `.credentials`。

- [ ] 能说清认证/授权区别与 401/403 分工。
- [ ] 能对比三种方案的形态与适用场景。
- [ ] 能说清框架与自己代码的安全责任边界。
- [ ] 运行示例，确认三种方案带凭证 200、无凭证拦截、文档登记三组断言通过。
