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

JWT 解决上一节的伪造洞：token 里装着用户名和过期时间，并用**只有服务端知道的密钥签名**，改任何一处签名就对不上。 服务端不用存 token，验签通过就认人——这叫无状态认证，横向扩容时不用共享会话存储。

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

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/security/oauth2-jwt/)。

现在我们已经有了完整的安全流程，接下来用 JWT 令牌和安全的密码哈希，让应用真正安全起来。

这些代码可以直接用于你的应用，你可以把密码哈希保存到数据库中，等等。

我们将从上一章结束的地方继续，逐步完善。

官方本节结构：

- 关于 JWT
- 安装 `PyJWT`
- 密码哈希
- 为什么使用密码哈希
- 安装 `pwdlib`
- 哈希并校验密码
- 处理 JWT 令牌
- 更新依赖项
- 更新 `/token` *路径操作*
- 关于 JWT “主题” `sub` 的技术细节
- 检查
- 使用 `scopes` 的高级用法
- 小结

## 代码标注图（增补）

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

## 项目对照（agent-starter）（增补）

agent-starter 对外提供 `/agent` 时就该用这套：JWT 验签在依赖层完成，路由只管业务。
密钥放 `.env`（和模型 Key 同级管理），token 过期 30 分钟，刷接口的脚本拿不到密钥就伪造不了。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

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
