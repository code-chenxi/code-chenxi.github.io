---
title: "安全第一步：OAuth2 密码模式的骨架"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 37
slug: stage1-detail-35-security-first-steps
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

### 代码骨架

先看骨架，再逐节拆解。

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

### 先分清两个角色：发 token 的和验 token 的

OAuth2 密码模式里有两类接口，职责完全不同：

- **`/token`**：只在登录时调一次，收用户名密码，验对了发一个 token。
- **业务接口**（如 `/items/`）：每次调用都带 token，服务端只认 token，不再看密码。

好处是密码只在登录时出现一次，之后流转的是可过期、可吊销的 token。类比 Spring Security：`/token` 相当于登录过滤器，业务接口前的校验相当于 `Authorization` 过滤器链，只是 FastAPI 把它写成了依赖注入。

### OAuth2PasswordBearer 做了三件事

```python
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")
```

1. 它是一个可调用对象，能当依赖用：从 `Authorization` 头解析出 `Bearer` 后面的字符串。
2. 它向 OpenAPI 声明安全方案，文档页因此出现 Authorize 按钮，知道该去 `token` 这个地址登录。
3. 头缺失或格式不对时，它直接抛 401，不用你在每个路由里手写判断。

注意 `tokenUrl="token"` 是相对路径，相对于应用根；如果登录接口挂在 `/api/token`，这里就要写全。

### 登录接口：OAuth2PasswordRequestForm

```python
@app.post("/token")
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):
    return {"access_token": form.username, "token_type": "bearer"}
```

`OAuth2PasswordRequestForm` 是 FastAPI 预置的表单模型，除了 `username`、`password` 还有可选的 `scope`、`client_id` 等字段。它必须用 `Depends()` 注入，因为它本质是表单参数的集合。客户端提交时用表单编码（`data=`），不是 JSON（`json=`），这是新手最常踩的坑：用 JSON 发会收到 422。

### 受保护接口长什么样

```python
@app.get("/items/")
async def read_items(token: Annotated[str, Depends(oauth2_scheme)]):
    return {"token": token}
```

路由函数拿到的 `token` 只是字符串，还没验真假、也不知道它属于谁。下一节（36）就是把这个字符串换成「当前用户对象」。先记住分层：**抽 token** 和 **认用户** 是两步，FastAPI 用依赖链把它们串起来。

### 用 TestClient 走完整流程

示例用 TestClient 演示三步：不带头访问 `/items/` 得 401；表单登录 `/token` 拿到 token；带 `Authorization: Bearer <token>` 再访问得 200。自己跑一遍，比看图更能记住请求头长什么样。真实项目里登录接口还必须走 HTTPS，否则密码和 token 在网络上是明文。

### 常见坑

- 用 JSON 提交登录表单，收到 422——必须表单编码，TestClient 里用 `data=` 不是 `json=`。
- `tokenUrl` 写错路径，接口本身能用但文档页 Authorize 按钮调不通。
- 把本节的假 token（用户名本身）当真方案上线，等于没做认证。
- 以为 `OAuth2PasswordBearer` 会验 token 真假——它只负责抽取，校验是你的依赖函数的事。

### 官方示意图

![/docs 中的 Authorize 按钮与锁图标](/post-images/fastapi-official/35-security-first-steps-image01.png)

<small>图：/docs 中的 Authorize 按钮与锁图标。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-first-steps/](https://fastapi.tiangolo.com/tutorial/security-first-steps/)</small>

![授权表单（填 username/password）](/post-images/fastapi-official/35-security-first-steps-image02.png)

<small>图：授权表单（填 username/password）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-first-steps/](https://fastapi.tiangolo.com/tutorial/security-first-steps/)</small>

![带 token 调用接口](/post-images/fastapi-official/35-security-first-steps-image03.png)

<small>图：带 token 调用接口。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-first-steps/](https://fastapi.tiangolo.com/tutorial/security-first-steps/)</small>

## 项目对照（agent-starter）

agent-starter 后续接真实模型 API 后，`/agent` 每次调用都花钱，认证是防刷的第一道门。落地方案：
加 `/token` 登录接口（用户先写死在配置里也行），`/agent` 和未来的会话接口加 token 依赖，`/health` 保持公开给探活。这一节先把骨架搭对，校验逻辑按 36–38 节逐步补真。

## 一问一答

1. `OAuth2PasswordBearer` 和 `OAuth2PasswordRequestForm` 分别用在哪类接口？
2. 登录成功返回的两个字段名为什么不能改？
3. token 放在请求哪里、什么格式？

<details><summary>答案</summary>

1. 前者用在业务接口抽 token，后者用在登录接口收用户名密码表单。
2. OAuth2 规范固定为 access_token 和 token_type，客户端与文档页按此解析。
3. Authorization 请求头，格式 Bearer 加空格加 token。

</details>

## 总结

- **OAuth2PasswordBearer 声明 token 从哪来**：`OAuth2PasswordBearer(tokenUrl="token")` 告诉 FastAPI 和文档页：登录接口在 `/token`，token 放在 `Authorization: Bearer <token>` 头里。
- **它本身是一个依赖**：把 `token: Annotated[str, Depends(oauth2_scheme)]` 写进路由参数，FastAPI 自动从请求头抽 token。
- **登录接口收的是表单不是 JSON**：`/token` 用 `OAuth2PasswordRequestForm`，字段固定叫 `username`、`password`，按 `application/x-www-form-urlencoded` 提交，这是 OAuth2 规范定的，别改名。
