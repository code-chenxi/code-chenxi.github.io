---
title: "安全第一步：OAuth2 密码模式的骨架"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 37
slug: stage1-brief-35-security-first-steps
summary: "这一节先不验真假，只把 OAuth2 密码模式的形状搭出来：客户端拿用户名密码换 token，之后每个请求在请求头里带 token。理解形状之后，后面三节才逐步把假 token 换成真校验、真哈希、真 JWT。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 35-security-first-steps</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security-first-steps/">https://fastapi.tiangolo.com/tutorial/security-first-steps/</a></small>

这一节先不验真假，只把 OAuth2 密码模式的**形状**搭出来：客户端拿用户名密码换 token，之后每个请求在请求头里带 token。
理解形状之后，后面三节才逐步把假 token 换成真校验、真哈希、真 JWT。

## 本节目标

- 能说清 OAuth2 密码流的 token 获取与携带方式
- 能写出 /token 登录接口的规范返回形状
- 知道 oauth2_scheme 注入的只是原始 token

## 核心要点速览

- **OAuth2PasswordBearer 声明 token 从哪来**：`OAuth2PasswordBearer(tokenUrl="token")` 告诉 FastAPI 和文档页：登录接口在 `/token`，token 放在 `Authorization: Bearer <token>` 头里。
- **它本身是一个依赖**：把 `token: Annotated[str, Depends(oauth2_scheme)]` 写进路由参数，FastAPI 自动从请求头抽 token；没带头直接 401，路由函数根本不执行。
- **登录接口收的是表单不是 JSON**：`/token` 用 `OAuth2PasswordRequestForm`，字段固定叫 `username`、`password`，按 `application/x-www-form-urlencoded` 提交，这是 OAuth2 规范定的，别改名。
- **返回格式也是规范定的**：登录成功返回 `{"access_token": ..., "token_type": "bearer"}`，字段名不能自创，前端和文档页的 Authorize 按钮都按这个格式解析。
- **本节 token 是假的**：示例里直接把用户名当 token 发回去，纯粹演示流程；任何人猜到用户名就能冒充，绝不能这样上线。
- **文档页能直接试**：打开 `/docs` 点 Authorize，填用户名密码，Swagger UI 会自动调 `/token` 并给后续请求带上头——这正是 `tokenUrl` 声明的作用。
- **401 与 WWW-Authenticate**：没带或带错 token 时返回 401，并带 `WWW-Authenticate: Bearer` 头告诉客户端该用什么方式认证。

## 分段学

### 看图学示例

```python
from typing import Annotated
from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

app = FastAPI()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.post("/token")
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    return {"access_token": form.username, "token_type": "bearer"}  # 假 token，仅演示

@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

### 看图学示例

```python
from typing import Annotated
from fastapi import Depends, FastAPI
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm

app = FastAPI()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

@app.post("/token")
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    return {"access_token": form.username, "token_type": "bearer"}  # 假 token，仅演示

@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Depends, FastAPI<br>
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm<br>
<br>
app = FastAPI()<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">oauth2_scheme = OAuth2PasswordBearer(tokenUrl=&quot;token&quot;)</span><br>
<br>
@app.post(&quot;/token&quot;)<br>
async def login(<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">form: Annotated[OAuth2PasswordRequestForm, Depends()]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;access_token&quot;: form.username, &quot;token_type&quot;: &quot;bearer&quot;}</span>  # 假 token，仅演示<br>
<br>
@app.get(&quot;/items/&quot;)<br>
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;token&quot;: token}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">tokenUrl=&quot;token&quot;</b>：告诉 /docs 去哪个接口拿 token，Authorize 按钮靠它工作。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">OAuth2PasswordRequestForm</b>：登录表单模型：username/password 按 OAuth2 规范以表单提交。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">access_token + token_type</b>：规范要求的返回形状，本节是假 token 仅演示流程。</span></div></div>
</div>

### 官方示意图

![/docs 中的 Authorize 按钮与锁图标](/post-images/fastapi-official/35-security-first-steps-image01.png)

<small>图：/docs 中的 Authorize 按钮与锁图标。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-first-steps/](https://fastapi.tiangolo.com/tutorial/security-first-steps/)</small>

![授权表单（填 username/password）](/post-images/fastapi-official/35-security-first-steps-image02.png)

<small>图：授权表单（填 username/password）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-first-steps/](https://fastapi.tiangolo.com/tutorial/security-first-steps/)</small>

![带 token 调用接口](/post-images/fastapi-official/35-security-first-steps-image03.png)

<small>图：带 token 调用接口。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-first-steps/](https://fastapi.tiangolo.com/tutorial/security-first-steps/)</small>

## 项目对照（agent-starter）

agent-starter 现在的 `/agent` 谁都能调。真要对外提供服务，第一步就是给它套上这层：先 `/token` 换 token，
`/agent` 参数里加 `Depends(oauth2_scheme)`，没 token 的请求在进路由前就被 401 拦下，模型调用的费用不会被陌生人刷。

## 一问一答

1. `/token` 为什么收表单而不是 JSON？
2. 请求没带 Authorization 头会发生什么？
3. 本节把用户名当 token 有什么问题？

<details><summary>答案</summary>

1. OAuth2 密码模式规范规定用表单编码，字段名固定 username/password。
2. 依赖直接返回 401，路由函数不执行。
3. token 可猜测、可伪造，等于没有认证，只能演示流程。

</details>

## 总结

- **OAuth2PasswordBearer 声明 token 从哪来**：`OAuth2PasswordBearer(tokenUrl="token")` 告诉 FastAPI 和文档页：登录接口在 `/token`，token 放在 `Authorization: Bearer <token>` 头里。
- **它本身是一个依赖**：把 `token: Annotated[str, Depends(oauth2_scheme)]` 写进路由参数，FastAPI 自动从请求头抽 token。
- **登录接口收的是表单不是 JSON**：`/token` 用 `OAuth2PasswordRequestForm`，字段固定叫 `username`、`password`，按 `application/x-www-form-urlencoded` 提交，这是 OAuth2 规范定的，别改名。
