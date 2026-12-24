---
title: "错误处理⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 26
slug: stage1-brief-24-handling-errors
summary: "业务错误抛 HTTPException，领域错误用自定义异常 + 处理器统一映射，校验失败框架自动 422，错误格式全站保持一致。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 24-handling-errors</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/handling-errors/">https://fastapi.tiangolo.com/tutorial/handling-errors/</a></small>

**业务错误抛 `HTTPException`，领域错误用自定义异常 + 处理器统一映射，校验失败框架自动 422**，错误格式全站保持一致。

## 本节目标

- 会用 `HTTPException` 抛带结构化 detail 与 headers 的错误。
- 会用自定义异常 + 处理器把领域错误统一映射成 HTTP 响应。
- 能覆盖校验错误格式，并为 agent-starter 设计错误码分工。

## 核心要点速览

- `raise HTTPException(status_code=404, detail="未知工具: x")`，响应体是 `{"detail": ...}`，这是 FastAPI 的标准错误形状。
- `detail` 可以是 dict：带上 `code` 字段给前端分发，如 `{"code": "unknown_tool", "available": [...]}`，比解析文案可靠。
- `HTTPException` 可带 `headers`：401 必须带 `WWW-Authenticate: Bearer`，规范要求、客户端靠它判断认证方式。
- **自定义异常 + `@app.exception_handler`**：业务层抛 `QuotaExceeded`，处理器统一转 429，领域代码不感知 HTTP。
- 校验错误可覆盖：注册 `RequestValidationError` 处理器，把默认的 detail 列表改成自家统一信封（如带 `code: validation_error`）。
- 不要捕获所有异常再回 200：未预料的 bug 应是 500 并留日志，藏起来只会让问题更难查。
- 错误码分工：404 找不到、401 没认证、403 没权限、409 冲突、422 参数/语义不合法、429 限流、500 服务端 bug。
- 抛错信息给人看、错误码给程序看，两者都给；敏感内部细节（堆栈、SQL、密钥）绝不进 detail。
- 处理器注册在 app 上全局生效，注册顺序与异常类型匹配：更具体的异常类优先于父类。

## 分段学

### 看图学示例

```python
@app.get("/tools/{name}")
def get_tool(name: str):
    if name not in TOOLS:
        raise HTTPException(status_code=404, detail=f"未知工具: {name}")
    return {"name": name}

class QuotaExceeded(Exception):
    def __init__(self, limit: int): self.limit = limit

@app.exception_handler(QuotaExceeded)
async def quota_handler(request: Request, exc: QuotaExceeded):
    return JSONResponse(status_code=429,
                        content={"detail": "配额用完", "code": "quota_exceeded"})
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.get(&quot;/tools/{name}&quot;)<br>
def get_tool(name: str):<br>
&nbsp;&nbsp;&nbsp;&nbsp;if name not in TOOLS:<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">raise HTTPException(status_code=404, detail=f&quot;未知工具: {name}&quot;)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;name&quot;: name}<br>
<br>
class QuotaExceeded(Exception):<br>
&nbsp;&nbsp;&nbsp;&nbsp;def __init__(self, limit: int): self.limit = limit<br>
<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">@app.exception_handler(QuotaExceeded)</span><br>
async def quota_handler(request: Request, exc: QuotaExceeded):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return <span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">JSONResponse(status_code=429,</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;content={&quot;detail&quot;: &quot;配额用完&quot;, &quot;code&quot;: &quot;quota_exceeded&quot;})
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">raise HTTPException(404, detail)</b>：业务错误直接抛，detail 进响应体，函数就此中断。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">exception_handler</b>：自定义异常注册全局处理器，业务代码只管抛领域异常。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">JSONResponse(429)</b>：处理器返回自定义响应体，可带业务 code 字段。</span></div></div>
</div>

## 项目对照（agent-starter）

- 现在 `/agent` 已在抛 422（模型输出不合法、未知工具、工具执行失败），本节是把这套做法规范化：给每类错误加 `code`。
- 工具执行失败要分层：参数不对是 422，工具内部崩溃应记录日志并回 500 或专用业务码，不要一律压成 422。
- 将来接真实模型后，限流/配额用自定义异常映射 429，模型超时映射 504，前端按 code 提示重试。
- 类比 Spring：`@ControllerAdvice` + `@ExceptionHandler` 就是 exception_handler，`ResponseStatusException` 近似 HTTPException。

## 一问一答

1. `detail` 用 dict 比纯字符串好在哪？
2. 自定义异常处理器解决什么问题？
3. 为什么未预料的 bug 不该捕获后回 200？

<details><summary>答案</summary>

1. 带 `code` 等结构化字段，前端按码分发，不必解析中文文案。
2. 业务层只抛领域异常，HTTP 状态码与格式在处理器一处统一映射，解耦且一致。
3. 监控看不到错误、日志定位困难，等于把 bug 藏起来；应回 500 并记录。

</details>

## 总结

- `raise HTTPException(status_code=404, detail="未知工具: x")`，响应体是 `{"detail": ...}`，这是 FastAPI 的标准错误形状。
- `detail` 可以是 dict：带上 `code` 字段给前端分发，如 `{"code": "unknown_tool", "available": [...]}`，比解析文案可靠。
- `HTTPException` 可带 `headers`：401 必须带 `WWW-Authenticate: Bearer`，规范要求、客户端靠它判断认证方式。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/handling-errors/
错误格式一旦对外发布就别乱改，调用方都按它写了分支。
