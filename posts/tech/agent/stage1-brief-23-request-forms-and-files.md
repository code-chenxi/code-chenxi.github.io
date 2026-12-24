---
title: "表单与文件"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 25
slug: stage1-brief-23-request-forms-and-files
summary: "文件和普通字段同传时，编码统一为 multipart/form-data：普通字段用 Form()、文件用 File()/UploadFile，不能再混 JSON。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 23-request-forms-and-files</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-forms-and-files/">https://fastapi.tiangolo.com/tutorial/request-forms-and-files/</a></small>

**文件和普通字段同传时，编码统一为 `multipart/form-data`：普通字段用 `Form()`、文件用 `File()`/`UploadFile`**，不能再混 JSON。

## 本节目标

- 会写普通字段与文件同传的接口，声明与发送都正确。
- 理解一个请求一种编码的约束，知道复杂元数据的替代方案。
- 知道凭证不该放表单字段，正式鉴权走请求头。

## 核心要点速览

- 只要请求里有文件，整个请求就是 multipart，普通字段也随之变成表单字段，声明必须写 `Form()`。
- 典型组合：标题 + token + 文件；或相册名 + 多张照片（`list[UploadFile]`）。
- **不能同时收 JSON 请求体**：一个请求只有一种编码，结构化元数据要么拆成表单字段，要么把 JSON 序列化成一个字符串字段再解析（下策）。
- 普通字段校验照常：`Form(min_length=1)`、类型转换、默认值都可用，失败 422。
- 客户端发送：TestClient/httpx 用 `data=` 放普通字段、`files=` 放文件，库自动拼 multipart 与边界符。
- 缺文件或缺必填字段都 422，哪部分缺就报哪部分，排查先看 detail 里的字段名。
- 字段顺序不重要，靠字段名匹配；同名多文件靠重复字段名。
- token 这类敏感字段放表单只是演示，正式鉴权应放请求头（34 节安全总览），别把凭证塞进请求体到处留痕。
- 依赖仍是 python-multipart，与纯表单、纯文件同一套解析。

## 分段学

### 看图学示例

```python
@app.post("/documents")
async def create_document(
    title: Annotated[str, Form(min_length=1)],
    token: Annotated[str, Form()],
    file: Annotated[UploadFile, File()],
):
    content = await file.read()
    return {"title": title, "filename": file.filename, "size": len(content)}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.post(&quot;/documents&quot;)<br>
async def create_document(<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">title: Annotated[str, Form(min_length=1)]</span>,<br>
&nbsp;&nbsp;&nbsp;&nbsp;token: Annotated[str, Form()],<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">file: Annotated[UploadFile, File()]</span>,<br>
):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">content = await file.read()</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;title&quot;: title, &quot;filename&quot;: file.filename, &quot;size&quot;: len(content)}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Form(min_length=1)</b>：表单字段和文件同请求：普通字段走 Form() 并带校验。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Annotated[UploadFile, File()]</b>：文件字段用 File()，整体编码必须是 multipart/form-data。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">await file.read()</b>：先校验字段再读文件，size 用 len(content) 算。</span></div></div>
</div>

## 项目对照（agent-starter）

- Agent「上传文档 + 提问」就是这个形态：`question` 表单字段 + `file` 文件字段，一次请求带齐。
- 若元数据变复杂（如多个选项、嵌套配置），优先拆成扁平表单字段；实在嵌套就改两步：先 JSON 创建任务，再单独传文件。
- 类比 Spring：`@RequestParam` 收普通字段 + `MultipartFile` 收文件，与此处一一对应。
- 文件安全规则同上一节：文件名不可信、大小要限、落盘名自生成。

## 一问一答

1. 有文件时普通字段为什么必须写 `Form()`？
2. 能在一个请求里同时收 JSON 体和文件吗？替代方案是什么？
3. 客户端用 httpx/TestClient 怎么同时发字段和文件？

<details><summary>答案</summary>

1. 编码已是 multipart，普通字段是其中的表单部分，不写 Form 会被当查询参数绑不上。
2. 不能，一个请求一种编码；元数据拆表单字段，或先 JSON 建任务再传文件。
3. `data=` 放普通字段、`files=` 放文件，库自动拼 multipart。

</details>

## 总结

- 只要请求里有文件，整个请求就是 multipart，普通字段也随之变成表单字段，声明必须写 `Form()`。
- 典型组合：标题 + token + 文件。
- **不能同时收 JSON 请求体**：一个请求只有一种编码，结构化元数据要么拆成表单字段，要么把 JSON 序列化成一个字符串字段再解析（下策）。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/request-forms-and-files/
表单三节（20–23）到此结束，下一节 24 回到错误处理主线。
