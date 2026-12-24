---
title: "安全总览"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 36
slug: stage1-brief-34-security
summary: "FastAPI 安全是「方案声明 + 依赖注入」：先声明用哪种认证方案，框架负责解析凭证与生成文档，校验逻辑仍是你写；本节只认形态，后续四节落地。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 34-security</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security/">https://fastapi.tiangolo.com/tutorial/security/</a></small>

**FastAPI 安全是「方案声明 + 依赖注入」：先声明用哪种认证方案，框架负责解析凭证与生成文档，校验逻辑仍是你写**；本节只认形态，后续四节落地。

## 本节目标

- 能区分认证与授权，以及 401/403 的分工。
- 认清 OAuth2 密码模式、HTTP Bearer、API Key 三种方案的形态与选型。
- 理解框架负责解析与文档、校验逻辑自己写的边界。

## 核心要点速览

- 认证（你是谁）与授权（你能干什么）分开：先验身份得当前用户，再判权限，401 与 403 分工同 30 节。
- **OAuth2 密码模式**：`OAuth2PasswordBearer(tokenUrl="login")`，登录接口收表单发 token，后续请求带 `Authorization: Bearer <token>`，文档出现 Authorize 按钮。
- **HTTP Bearer**：`HTTPBearer()` 只解析 Bearer 头、不绑定登录流程，注入的是凭证对象，token 在 `.credentials`。
- **API Key**：`APIKeyHeader(name="X-API-Key")` 自定义头，适合服务间调用，简单但无用户身份概念。
- 方案对象本身是依赖：`token: Annotated[str, Depends(oauth2_scheme)]`，无凭证时框架自动 401 并带 `WWW-Authenticate`。
- `Security()` 与 `Depends()` 相近，但可声明 `scopes` 权限范围，进阶章节展开。
- 方案登记进 OpenAPI 的 `securitySchemes`，文档据此生成授权 UI，调用方知道怎么带凭证。
- 框架只管解析与文档，**验 token 真伪、查用户、判权限仍是你的代码**（35–38 节）。
- 密码与 token 底线：密码存慢哈希、token 有过期、传输走 HTTPS、凭证不进日志。

## 分段学

### 看图学示例

```python
from fastapi.security import APIKeyHeader, HTTPBearer, OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")
bearer_scheme = HTTPBearer()
api_key_scheme = APIKeyHeader(name="X-API-Key")

@app.get("/me/oauth2")
def me_oauth2(token: Annotated[str, Depends(oauth2_scheme)]):
    return check_token(token)   # 校验逻辑自己写，38 节换 JWT

@app.get("/me/api-key")
def me_api_key(key: Annotated[str, Depends(api_key_scheme)]):
    ...
```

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
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">OAuth2PasswordBearer</b>：OAuth2 密码流方案：从 Authorization: Bearer 头取 token，tokenUrl 指向登录接口。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">HTTPBearer</b>：只要 Bearer token、不绑定 OAuth2 流程的方案。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">APIKeyHeader</b>：API Key 放请求头，适合服务间调用。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#ea580c">Depends(oauth2_scheme)</b>：安全方案本质是依赖，注入的是原始 token，校验逻辑自己写。</span></div></div>
</div>

## 项目对照（agent-starter）

- Agent 服务给人用选 OAuth2 密码模式 + JWT（35–38 节路线），给其他服务调用可加 API Key 通道。
- 当前 `/agent` 无鉴权，正式部署前必须加；先按本节选型，再逐节落地登录、当前用户、JWT。
- 工具权限（只读/写操作）是授权层，建在认证之上用子依赖实现（30 节）。
- 类比 Spring Security：方案声明像 `SecurityFilterChain` 配置，依赖注入像 `@AuthenticationPrincipal` 取当前用户。

## 一问一答

1. OAuth2PasswordBearer 与 HTTPBearer 区别？
2. 无凭证时谁返回 401，带什么头？
3. API Key 适合什么场景、缺什么？

<details><summary>答案</summary>

1. 前者绑定登录流程（tokenUrl）并生成文档授权 UI，后者只解析 Bearer 头。
2. 框架按方案自动返回 401，带 `WWW-Authenticate: Bearer`。
3. 服务间调用；缺用户身份与细粒度权限概念。

</details>

## 总结

- 认证（你是谁）与授权（你能干什么）分开：先验身份得当前用户，再判权限，401 与 403 分工同 30 节。
- **OAuth2 密码模式**：`OAuth2PasswordBearer(tokenUrl="login")`，登录接口收表单发 token，后续请求带 `Authorization: Bearer <token>`，文档出现 Authorize 按钮。
- **HTTP Bearer**：`HTTPBearer()` 只解析 Bearer 头、不绑定登录流程，注入的是凭证对象，token 在 `.credentials`。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/security/ 下一节 35 实现 OAuth2 登录发 token。
