---
title: "获取当前用户：从 token 到用户对象"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 38
slug: stage1-brief-36-security-get-current-user
summary: "上一节路由只拿到 token 字符串。这一节把字符串翻译成当前用户对象，业务代码直接用 current_user，不用每个接口自己查用户。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 36-security-get-current-user</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/security-get-current-user/">https://fastapi.tiangolo.com/tutorial/security-get-current-user/</a></small>

上一节路由只拿到 token 字符串。这一节把字符串翻译成**当前用户对象**，业务代码直接用 `current_user`，不用每个接口自己查用户。
做法是再写一层依赖：它依赖上一节的 `oauth2_scheme`，查假用户库，查不到抛 401。

## 本节目标

- 能用依赖链把 token 换成当前用户对象
- 知道 401 要带 WWW-Authenticate 头
- 能区分认证与禁用检查的分层

## 核心要点速览

- **依赖可以套依赖**：`get_current_user` 自己声明 `Depends(oauth2_scheme)`，路由只声明 `Depends(get_current_user)`，FastAPI 按链依次执行。
- **用户模型与数据库模型分开**：对外返回的 `User` 不含密码字段；库里存的 `UserInDB` 多一个 `hashed_password`。响应模型过滤掉敏感字段，避免把密码哈希漏出去。
- **查不到用户抛 401**：token 对应用户不存在时抛 `HTTPException(401, detail="...", headers={"WWW-Authenticate": "Bearer"})`，不要返回 None 让路由自己判断。
- **再叠一层查状态**：`get_current_active_user` 依赖 `get_current_user`，额外检查 `disabled`，被禁用抛 400。权限、状态这类横切检查都这样叠。
- **路由签名变干净**：`current_user: Annotated[User, Depends(get_current_active_user)]` 一行，认证、查用户、查状态全在依赖链里完成。
- **本节 token 仍是假的**：token 还是用户名本身，查库只是拿它当 key。真伪校验在 37、38 节补上，但依赖链的结构从此定型。
- **类型标注让编辑器帮忙**：依赖函数标注返回 `User`，路由里 `current_user.username` 有补全和类型检查，和 Spring 里注入 Principal 的体验类似。

## 分段学

### 看图学示例

```python
async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    user = fake_users_db.get(token)  # 本节 token 就是用户名
    if not user:
        raise HTTPException(401, "无效的认证凭据",
                            headers={"WWW-Authenticate": "Bearer"})
    return User(**user)

async def get_current_active_user(
        current_user: Annotated[User, Depends(get_current_user)]) -> User:
    if current_user.disabled:
        raise HTTPException(400, "用户已被禁用")
    return current_user

@app.get("/users/me")
async def read_me(current_user: Annotated[User, Depends(get_current_active_user)]):
    return current_user
```

### 看图学示例

```python
async def get_current_user(token: Annotated[str, Depends(oauth2_scheme)]) -> User:
    user = fake_users_db.get(token)  # 本节 token 就是用户名
    if not user:
        raise HTTPException(401, "无效的认证凭据",
                            headers={"WWW-Authenticate": "Bearer"})
    return User(**user)

async def get_current_active_user(
        current_user: Annotated[User, Depends(get_current_user)]) -> User:
    if current_user.disabled:
        raise HTTPException(400, "用户已被禁用")
    return current_user

@app.get("/users/me")
async def read_me(current_user: Annotated[User, Depends(get_current_active_user)]):
    return current_user
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
async def get_current_user(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">token: Annotated[str, Depends(oauth2_scheme)]</span>) -&gt; User:<br>
&nbsp;&nbsp;&nbsp;&nbsp;user = fake_users_db.get(token)  # 本节 token 就是用户名<br>
&nbsp;&nbsp;&nbsp;&nbsp;if not user:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(401, &quot;无效的认证凭据&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">headers={&quot;WWW-Authenticate&quot;: &quot;Bearer&quot;}</span>)<br>
&nbsp;&nbsp;&nbsp;&nbsp;return User(**user)<br>
<br>
async def get_current_active_user(<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;current_user: Annotated[User, Depends(get_current_user)]) -&gt; User:<br>
&nbsp;&nbsp;&nbsp;&nbsp;if current_user.disabled:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;raise HTTPException(400, &quot;用户已被禁用&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;return current_user<br>
<br>
@app.get(&quot;/users/me&quot;)<br>
async def read_me(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">current_user: Annotated[User, Depends(get_current_active_user)]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return current_user
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Depends(oauth2_scheme)</b>：先由方案取出 token，再在依赖里换成当前用户。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">WWW-Authenticate 头</b>：401 必须带这个头，告诉客户端用 Bearer 方式认证。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">Depends(get_current_active_user)</b>：接口直接拿到用户对象，认证+禁用检查都在依赖链里完成。</span></div></div>
</div>

## 项目对照（agent-starter）

agent-starter 将来做多用户会话时，`/agent` 需要知道「谁在说话」才能存各自的历史。
`current_user` 依赖就是入口：路由拿到用户对象后，会话记录、额度统计都挂在 `current_user.username` 上。

## 一问一答

1. 为什么 User 和 UserInDB 要分两个模型？
2. token 对应用户不存在时应该返回什么？
3. disabled 检查为什么单独叠一层依赖？

<details><summary>答案</summary>

1. 对外模型不含密码哈希，防止响应把敏感字段漏出去。
2. 抛 401 并带 WWW-Authenticate: Bearer 头。
3. 状态检查与身份识别分离，需要时组合，不需要的接口不背这个限制。

</details>

## 总结

- **依赖可以套依赖**：`get_current_user` 自己声明 `Depends(oauth2_scheme)`，路由只声明 `Depends(get_current_user)`，FastAPI 按链依次执行。
- **用户模型与数据库模型分开**：对外返回的 `User` 不含密码字段。
- **查不到用户抛 401**：token 对应用户不存在时抛 `HTTPException(401, detail="...", headers={"WWW-Authenticate": "Bearer"})`，不要返回 None 让路由自己判断。
