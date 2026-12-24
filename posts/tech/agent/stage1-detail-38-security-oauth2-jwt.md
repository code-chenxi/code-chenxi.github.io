---
title: "OAuth2 与 JWT：带签名的 token"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 40
slug: stage1-detail-38-security-oauth2-jwt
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

### 代码骨架

先看骨架，再逐节拆解。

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

### JWT 长什么样

一个 JWT 是三段 base64 用点连接：头部声明算法（如 HS256）、载荷装声明（`sub` 用户名、`exp` 过期时间）、签名是前两段加密钥算出的 HMAC。关键认知：**签名保证没被篡改，不保证内容保密**。把 token 粘到解码工具里 payload 一目了然，所以只放用户标识和过期时间这类非敏感信息。

### 签发：登录成功时

```python
def create_access_token(username: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=30)
    return jwt.encode({"sub": username, "exp": expire}, SECRET_KEY, algorithm="HS256")
```

时间必须带时区（`timezone.utc`），裸 `datetime.now()` 在不同时区部署时会算错过期。官方教程把过期分钟数做成配置项，方便按环境调整。登录接口其余部分和 37 节相同：查用户、验密码哈希、成功发 token，只是 token 从用户名换成了 JWT。

### 校验：依赖里验签

```python
try:
    payload = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
    username: str | None = payload.get("sub")
    if username is None:
        raise credentials_exception
except jwt.InvalidTokenError:
    raise credentials_exception
```

`jwt.decode` 一步完成验签和验过期，任何问题抛 `InvalidTokenError` 的子类。`algorithms` 必须显式传列表，防算法混淆攻击。验签通过后再按 `sub` 查用户（用户可能已被删或禁用，所以查库这步不能省）。

### 密码哈希：加盐的真算法

示例用标准库演示真哈希的形状：每个用户随机生成盐，`hashlib.pbkdf2_hmac("sha256", password, salt, 100_000)` 迭代十万次，存 `盐:哈希`；校验时用同样的盐重算，`hmac.compare_digest` 恒定时间比对。生产环境直接用成熟库（如官方教程的 pwdlib + argon2/bcrypt），原理相同：单向、加盐、故意慢。

### 无状态的代价

JWT 不存服务端，好处是扩容简单；代价是**签发后难以吊销**：用户改密码、被封禁，已发 token 在过期前仍然有效（除非校验时查库看状态，示例正是这样兜底的）。所以过期时间要短，敏感操作可要求重新输入密码。需要即时吊销的场景用服务端会话或黑名单，那是进阶取舍。

### 示例验证点

示例验证四件事：正确密码登录拿到 JWT 并访问成功；篡改 token 任意字符后 401；用错误密钥签的 token 401；过期 token（示例直接签一个已过期的）401。自己动手改一位字符看它被拒，比读十遍「签名防篡改」管用。

### 常见坑

- 把敏感信息放进 JWT payload，以为签名等于加密。
- `SECRET_KEY` 硬编码进仓库，泄露后所有 token 可伪造；必须走环境变量且足够随机。
- 过期时间用无时区的本地时间，换部署时区就误判。
- `jwt.decode` 不传 `algorithms` 或传错，引入算法混淆风险。
- token 过期设太长（如 30 天），泄露后长期可用。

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

agent-starter 的完整认证落地方案到此齐了：`.env` 放 `SECRET_KEY` 与用户密码哈希，`/token` 登录签发 30 分钟 JWT，
`/agent` 与会话接口用 `get_current_user` 依赖验签并查用户状态，`/health` 公开。后续加多用户时用户表进数据库（41 节），依赖链结构不变。

## 一问一答

1. JWT 三段分别是什么？
2. 验签通过后为什么还要查库？
3. JWT 难以吊销怎么缓解？

<details><summary>答案</summary>

1. 头部（算法）、载荷（sub/exp 等声明）、签名。
2. 用户可能已被删除或禁用，token 本身不反映最新状态。
3. 短过期时间，校验时查用户状态，敏感操作重新验密码。

</details>

## 总结

- **JWT 三段结构**：`header.payload.signature`，前两段是 base64 编码的 JSON（谁都能解码看），第三段是密钥签名。
- **sub 与 exp**：payload 里 `sub` 是主体（用户名），`exp` 是过期时间戳。
- **PyJWT 编解码**：`jwt.encode(payload, SECRET_KEY, algorithm="HS256")` 签发。
