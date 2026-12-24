---
title: "OAuth2 与 JWT：带签名的 token"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 40
slug: stage1-brief-38-security-oauth2-jwt
summary: "JWT 解决上一节的伪造洞：token 里装着用户名和过期时间，并用只有服务端知道的密钥签名，改任何一处签名就对不上。服务端不用存 token，验签通过就认人——这叫无状态认证，横向扩容时不用共享会话存储。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 38-security-oauth2-jwt</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/">https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/</a></small>

JWT 解决上一节的伪造洞：token 里装着用户名和过期时间，并用**只有服务端知道的密钥签名**，改任何一处签名就对不上。
服务端不用存 token，验签通过就认人——这叫无状态认证，横向扩容时不用共享会话存储。

## 本节目标

- 能签发和验证带 exp 的 JWT
- 知道 sub/exp 声明的含义
- 知道密钥必须从环境变量读

## 核心要点速览

- **JWT 三段结构**：`header.payload.signature`，前两段是 base64 编码的 JSON（谁都能解码看），第三段是密钥签名。**JWT 不是加密，别往里放敏感信息。**
- **sub 与 exp**：payload 里 `sub` 是主体（用户名），`exp` 是过期时间戳。登录时写入，校验时读出并检查过期。
- **PyJWT 编解码**：`jwt.encode(payload, SECRET_KEY, algorithm="HS256")` 签发；`jwt.decode(token, SECRET_KEY, algorithms=["HS256"])` 验签加验过期，失败抛 `InvalidTokenError`。
- **密钥只放服务端**：`SECRET_KEY` 从环境变量读，绝不进代码仓库。密钥泄露等于任何人都能签发任意用户 token。
- **密码哈希换真算法**：示例用标准库 `hashlib.pbkdf2_hmac` 加随机盐存哈希，`hmac.compare_digest` 恒定时间比对；生产可用官方推荐的 pwdlib 等库。
- **过期要短**：access token 一般几十分钟到几小时。过期后客户端重新登录（或用 refresh token 换新，进阶话题）。
- **校验失败统一 401**：签名不对、过期、sub 缺失、用户不存在，全部同一个 401，不给攻击者区分失败原因的机会。

## 分段学

### 看图学示例

```python
import jwt
from datetime import datetime, timedelta, timezone

SECRET_KEY = "本地演示密钥-生产从环境变量读"
ALGORITHM = "HS256"

def create_access_token(username: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=30)
    return jwt.encode({"sub": username, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "无效的认证凭据",
                            headers={"WWW-Authenticate": "Bearer"})
    ...
```

### 看图学示例

```python
import jwt
from datetime import datetime, timedelta, timezone

SECRET_KEY = "本地演示密钥-生产从环境变量读"
ALGORITHM = "HS256"

def create_access_token(username: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=30)
    return jwt.encode({"sub": username, "exp": expire}, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
    except jwt.InvalidTokenError:
        raise HTTPException(401, "无效的认证凭据",
                            headers={"WWW-Authenticate": "Bearer"})
    ...
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
import jwt<br>
from datetime import datetime, timedelta, timezone<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">SECRET_KEY = &quot;本地演示密钥-生产从环境变量读&quot;</span><br>
ALGORITHM = &quot;HS256&quot;<br>
<br>
def create_access_token(username: str) -&gt; str:<br>
&nbsp;&nbsp;&nbsp;&nbsp;expire = datetime.now(timezone.utc) + timedelta(minutes=30)<br>
&nbsp;&nbsp;&nbsp;&nbsp;return <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">jwt.encode({&quot;sub&quot;: username, &quot;exp&quot;: expire}, SECRET_KEY, algorithm=ALGORITHM)</span><br>
<br>
async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]) -&gt; User:<br>
&nbsp;&nbsp;&nbsp;&nbsp;try:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;username = payload.get(&quot;sub&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;except jwt.InvalidTokenError:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(401, &quot;无效的认证凭据&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;headers={&quot;WWW-Authenticate&quot;: &quot;Bearer&quot;})<br>
&nbsp;&nbsp;&nbsp;&nbsp;...
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">jwt.encode(sub+exp)</b>：sub 是主体（用户名），exp 是过期时间，签名防篡改。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">jwt.decode</b>：验签+验过期一次完成，失败抛 InvalidTokenError。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">SECRET_KEY</b>：签名密钥生产必须从环境变量读，绝不写死进代码仓库。</span></div></div>
</div>

### 官方示意图

![授权表单](/post-images/fastapi-official/38-security-oauth2-jwt-image07.png)

<small>图：授权表单。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/](https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/)</small>

![登录获取 JWT](/post-images/fastapi-official/38-security-oauth2-jwt-image08.png)

<small>图：登录获取 JWT。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/](https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/)</small>

![带 JWT 访问受保护接口](/post-images/fastapi-official/38-security-oauth2-jwt-image09.png)

<small>图：带 JWT 访问受保护接口。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/](https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/)</small>

![JWT 流程文档展示](/post-images/fastapi-official/38-security-oauth2-jwt-image10.png)

<small>图：JWT 流程文档展示。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/](https://fastapi.tiangolo.com/tutorial/security-oauth2-jwt/)</small>

## 项目对照（agent-starter）

agent-starter 对外提供 `/agent` 时就该用这套：JWT 验签在依赖层完成，路由只管业务。
密钥放 `.env`（和模型 Key 同级管理），token 过期 30 分钟，刷接口的脚本拿不到密钥就伪造不了。

## 一问一答

1. JWT 的 payload 能放密码吗？为什么？
2. 服务端为什么不用存 token 就能认人？
3. SECRET_KEY 泄露后果是什么？

<details><summary>答案</summary>

1. 不能，前两段只是 base64 编码，谁都能解码读出。
2. 验签通过即证明 token 由服务端签发且未被篡改，sub 里有用户名。
3. 任何人可签发任意用户的有效 token，认证完全失效。

</details>

## 总结

- **JWT 三段结构**：`header.payload.signature`，前两段是 base64 编码的 JSON（谁都能解码看），第三段是密钥签名。
- **sub 与 exp**：payload 里 `sub` 是主体（用户名），`exp` 是过期时间戳。
- **PyJWT 编解码**：`jwt.encode(payload, SECRET_KEY, algorithm="HS256")` 签发。
