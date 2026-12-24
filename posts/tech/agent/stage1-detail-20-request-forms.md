---
title: "表单请求"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 22
slug: stage1-detail-20-request-forms
summary: "能说清表单编码与 JSON 编码的区别，以及各自适用场景。会用 Annotated[..., Form()] 声明带校验的表单字段。知道 python-multipart 的作用，客户端发送方式不会用错。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 20-request-forms</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-forms/">https://fastapi.tiangolo.com/tutorial/request-forms/</a></small>

## 本节目标

- 能说清表单编码与 JSON 编码的区别，以及各自适用场景。
- 会用 `Annotated[..., Form()]` 声明带校验的表单字段。
- 知道 python-multipart 的作用，客户端发送方式不会用错。

## 核心要点速览

- JSON 接口字段靠模型或裸参数推断；表单字段必须显式写 `Annotated[str, Form()]`，否则会被当查询参数。
- 表单编码长得像查询串：`username=ada&password=s3cret`，放在请求体里，Content-Type 是 `application/x-www-form-urlencoded`。
- **必须装 `python-multipart`** 才能解析表单与文件，没装时接口直接报错，这是新手最常见的坑。
- `Form()` 与 `Query()/Path()` 用法一致：`min_length`、`ge/le`、默认值、可选字段都能写，校验失败同样 422。
- 表单值全是字符串，`score: int` 会自动把 `"5"` 转成 `5`，转不了 422。
- 客户端发送方式：浏览器原生 `<form>`、curl 用 `-d`、TestClient/httpx 用 `data=`；**用 `json=` 发表单接口必然 422**。
- 什么时候用表单：OAuth2 密码模式登录（规范要求）、对接只支持表单的第三方、简单 HTML 页面提交。
- 什么时候不用：自家前后端 API 优先 JSON，结构化、嵌套、类型都更清楚；表单只适合扁平键值。
- 密码字段照样只进不出：响应、日志里都不回显，示例用断言验证了这一点。

## 分段学

### 表单是什么编码

HTML 表单提交时，浏览器把字段拼成 `username=ada&password=s3cret` 放在请求体里，Content-Type 标为 `application/x-www-form-urlencoded`。
它和 URL 查询串长得一模一样，区别只是位置：查询串在 URL 里，表单在请求体里。
**所有值都是字符串**，没有嵌套、没有数组字面量（同名字段可重复出现），这是它与 JSON 的根本差距。
类比 Spring：`@ModelAttribute` 绑的就是这种编码，`@RequestBody` 绑 JSON，两条路在 FastAPI 里分别对应 `Form()` 与请求体模型。

### 声明表单字段

```python
from typing import Annotated
from fastapi import Form

@app.post("/login")
def login(username: Annotated[str, Form()],
          password: Annotated[str, Form()]):
    return {"username": username, "token_type": "bearer",
            "access_token": f"demo-token-for-{username}"}
```

- 必须显式写 `Form()`：不写的话，标量参数默认被当成查询参数，表单里传的值根本绑不上。
- 旧写法 `username: str = Form()` 也能用，但新代码统一 `Annotated` 风格，与 Query/Path 保持一致。
- 校验照常可用：`Form(min_length=2)`、`Form(ge=1, le=5)`，默认值表示可选字段，失败自动 422 并指出字段。
- 类型转换自动发生：表单传来的 `"5"` 绑到 `int` 字段变 `5`，传 `"abc"` 则 422。
- **依赖 python-multipart**：FastAPI 把表单/文件解析交给它，没装时一调接口就报错；装包时注意包名是 `python-multipart`，导入名是 `multipart`。

### 客户端怎么发

```python
# TestClient / httpx：data= 是表单，json= 是 JSON，别混
client.post("/login", data={"username": "ada", "password": "s3cret"})
# curl：-d 自动带表单 Content-Type
# curl -X POST localhost:8000/login -d 'username=ada&password=s3cret'
```

示例专门演示了错误用法：同一接口用 `json=` 发送得到 422。原因不是字段不对，而是 Content-Type 对不上——框架按表单编码去解析 JSON 文本，解析不出字段。
反过来 JSON 接口收到表单编码同样 422。**先对编码，再谈字段**，这是排查这类 422 的第一步：看请求头 Content-Type 是什么、接口声明的是什么。

### 什么时候用表单，什么时候不用

用表单的场合：

- **OAuth2 密码模式登录**：规范要求 `username/password` 以表单提交（35 节起的安全章节会用到），这是学表单的主要理由。
- 对接只支持表单的第三方回调、支付通知等。
- 无 JS 的简单 HTML 页面原生提交。

不用表单的场合：自家前后端 API 一律 JSON。嵌套对象、列表、布尔、null 这些 JSON 都有原生表达，表单只能靠约定硬凑；校验错误信息 JSON 路径也更完整。
一句话：**表单是兼容性选项，不是默认选项。**

### 常见坑

- **忘装 python-multipart**：报错信息不直观，先查这个包在不在。
- **字段忘写 `Form()`**：被当查询参数，表单传什么都绑不上，还容易误以为是前端没传。
- **客户端用 `json=` 发表单接口**：422，先查 Content-Type。
- **把密码写进日志或响应**：表单登录接口最容易顺手打印整个请求体，禁止。
- **指望表单传嵌套结构**：只能扁平键值，复杂结构改 JSON 或用表单模型 + JSON 字符串字段（不推荐）。

### 字段细节：同名多值与可选字段

表单允许同名字段重复出现，声明为列表即可收下：

```python
@app.post("/survey")
def survey(tags: Annotated[list[str], Form()]):
    return {"tags": tags}
# 发送 data={"tags": ["快", "准"]}，编码为 tags=快&tags=准
```

- 可选字段给默认值：`comment: Annotated[str, Form()] = ""`，不传时用默认值，传了空串也是空串，两者要分清。
- 布尔字段传 `"true"/"false"` 能转，传 `"yes"` 之类非标准写法容易 422，前端统一用 true/false。
- 字段名要和表单里的 `name` 属性逐字一致，包括下划线；对不上时必填字段报缺失，排查先对名字。

### 看图学示例

```python
from typing import Annotated
from fastapi import Form

@app.post("/login")
def login(username: Annotated[str, Form()],
          password: Annotated[str, Form()]):
    return {"username": username, "token_type": "bearer"}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Form<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">@app.post(&quot;/login&quot;)</span><br>
def login(<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">username: Annotated[str, Form()]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;password: Annotated[str, Form()]):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">return {&quot;username&quot;: username, &quot;token_type&quot;: &quot;bearer&quot;}</span>
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Annotated[str, Form()]</b>：表单字段用 Form() 声明，编码是 application/x-www-form-urlencoded，不是 JSON。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">返回 token_type</b>：登录接口典型返回，OAuth2 密码流就靠表单收账号密码。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">@app.post(&quot;/login&quot;)</b>：表单只能走 POST 等有请求体的方法，GET 没有表单体。</span></div></div>
</div>

## 项目对照（agent-starter）

- `/agent` 保持 JSON 不变，`AgentRequest` 模型就是正确形态。
- 将来加登录鉴权时，`POST /login` 必须按 OAuth2 规范收表单，本节的 `login` 示例就是雏形；真实实现要查库验哈希、发 token，密码绝不回显（示例断言了响应不含密码）。
- 若想做个零构建的调试页（原生 `<form>` 直接提交 prompt），后端需要一个表单版入口；但正式前端走 JSON，不要为调试页污染主接口。
- 字段超过四五个就升级到表单模型（21 节），签名保持干净。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/request-forms/

## 总结

- JSON 接口字段靠模型或裸参数推断。
- 表单编码长得像查询串：`username=ada&password=s3cret`，放在请求体里，Content-Type 是 `application/x-www-form-urlencoded`。
- **必须装 `python-multipart`**才能解析表单与文件，没装时接口直接报错，这是新手最常见的坑。

- [ ] 能说清表单编码与 JSON 编码在结构、类型、Content-Type 上的区别。
- [ ] 能写出带校验与默认值的 `Form()` 字段，并用 `data=` 正确发送。
- [ ] 知道 OAuth2 登录为什么必须是表单。
- [ ] 运行示例，确认正常登录、json 误发 422、评分校验 422 三处断言通过。
