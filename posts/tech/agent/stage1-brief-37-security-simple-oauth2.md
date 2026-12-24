---
title: "简单 OAuth2：把登录校验补真"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 39
slug: stage1-brief-37-security-simple-oauth2
summary: "前两节的登录接口来者不拒。这一节把 35 的发 token 和 36 的查用户拼起来，并加上密码校验：密码不对不发 token。密码在库里只存哈希，登录时把输入哈希后比对——本节用假哈希演示流程，38 节换真算法。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 37-security-simple-oauth2</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security-simple-oauth2/">https://fastapi.tiangolo.com/tutorial/security-simple-oauth2/</a></small>

前两节的登录接口来者不拒。这一节把 35 的发 token 和 36 的查用户拼起来，并加上**密码校验**：密码不对不发 token。 密码在库里只存哈希，登录时把输入哈希后比对——本节用假哈希演示流程，38 节换真算法。

## 本节目标

- 能写出查用户、比哈希、发 token 的登录流程
- 知道错误信息要统一防枚举
- 知道演示哈希不能上生产

## 核心要点速览

- **登录三步**：按用户名查库 → 校验密码哈希 → 都对才发 token。任何一步失败都返回同样的错误，不泄露是哪一步错。
- **密码只存哈希**：库里存 `hashed_password`，永远不存明文。即使数据库泄露，攻击者拿到的也不是能直接登录的密码。
- **本节哈希是假的**：`fake_hash_password` 只是加前缀，毫无安全性，纯粹演示「存哈希、比哈希」的形状。真项目用 bcrypt/argon2 类算法（38 节）。
- **登录失败用 400**：官方示例对用户名或密码错误返回 400 + `Incorrect username or password`，文案不区分两者，防枚举。
- **token 仍是用户名**：发出去的 token 还是用户名本身，所以知道用户名就能绕过登录直接伪造——这是本节故意留的洞，38 节用 JWT 签名堵上。
- **完整链路跑通**：登录拿 token → 带头访问 `/users/me` → 依赖链查用户查状态。至此认证的骨架和血肉齐了，只差 token 防伪。
- **scope 先不碰**：OAuth2 的权限范围（scope）在进阶阶段讲，本节先把身份认证做对，授权是另一层。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/security/simple-oauth2/)。

本章添加上一章示例中欠缺的部分，实现完整的安全流。

首先，使用 **FastAPI** 安全工具获取 `username` 和 `password`。

OAuth2 规范要求使用“密码流”（也就是我们正在使用的流程）时，客户端或用户必须以表单数据形式发送 `username` 和 `password` 字段。

官方本节结构：

- 获取 `username` 和 `password`
- `scope`
- 获取 `username` 和 `password` 的代码
- `OAuth2PasswordRequestForm`
- 使用表单数据
- 校验密码
- 返回 Token
- 更新依赖项
- 实际效果
- 身份验证
- 获取当前用户数据
- 未激活用户
- 小结

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
def fake_hash_password(password: str) -&gt; str:<br>
&nbsp;&nbsp;&nbsp;&nbsp;return &quot;fakehashed&quot; + password  # 仅演示，毫无安全性<br>
<br>
@app.post(&quot;/token&quot;)<br>
async def login(form: Annotated[OAuth2PasswordRequestForm, Depends()]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">record = fake_users_db.get(form.username)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;if not record or <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">fake_hash_password(form.password) != record[&quot;hashed_password&quot;]</span>:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">raise HTTPException(400, &quot;用户名或密码不正确&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;access_token&quot;: form.username, &quot;token_type&quot;: &quot;bearer&quot;}
</div>

## 项目对照（agent-starter）（增补）

agent-starter 若先做个单用户版本自用，这套就够了：配置里放一个用户和密码哈希，
`/token` 校验后发 token，`/agent` 带依赖。但 token 可伪造的洞必须在对外前用 38 节的 JWT 堵上。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 为什么库里只存密码哈希不存明文？
2. 登录失败为什么不区分用户名错还是密码错？
3. 本节方案最大的洞是什么？

<details><summary>答案</summary>

1. 数据库泄露时攻击者拿不到可直接登录的明文密码。
2. 防止攻击者枚举哪些用户名存在。
3. token 就是用户名，知道用户名即可伪造，绕过登录。

</details>

## 总结

- **登录三步**：按用户名查库 → 校验密码哈希 → 都对才发 token。
- **密码只存哈希**：库里存 `hashed_password`，永远不存明文。
- **本节哈希是假的**：`fake_hash_password` 只是加前缀，毫无安全性，纯粹演示「存哈希、比哈希」的形状。
