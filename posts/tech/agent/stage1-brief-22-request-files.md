---
title: "文件上传"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 24
slug: stage1-brief-22-request-files
summary: "文件上传走 multipart/form-data 编码，字段声明为 UploadFile（推荐）或 bytes（小文件），多文件用列表。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 22-request-files</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/request-files/">https://fastapi.tiangolo.com/tutorial/request-files/</a></small>

**文件上传走 `multipart/form-data` 编码，字段声明为 `UploadFile`（推荐）或 `bytes`（小文件）**，多文件用列表。

## 本节目标

- 能区分 `UploadFile` 与 `bytes` 两种接收方式并正确选型。
- 会写单文件、多文件、可选文件三种接口，客户端发送方式正确。
- 知道文件名与 content_type 不可信，大小限制要自己做。

## 核心要点速览

- `UploadFile` 带 `filename`、`content_type` 和类文件对象，`await file.read()` 读内容；大文件可分块读，不必整份进内存。
- `Annotated[bytes, File()]` 把整个文件读进内存，只适合小文件，拿不到文件名和类型。
- **优先 `UploadFile`**：有元信息、能分块、底层是 spooled 临时文件，大文件不爆内存。
- 多文件：`files: list[UploadFile]`，客户端同名字段重复发送。
- 可选文件：`file: UploadFile | None = None`，不传时为 None，要先判空再读。
- 客户端发送：TestClient/httpx 用 `files={"file": ("notes.txt", b"...", "text/plain")}`，三元组是文件名、内容、MIME。
- **必须装 python-multipart**，和表单同一依赖，没装直接报错。
- `content_type` 与文件名都来自客户端，**不可信**：校验类型要看文件头魔数，落盘文件名要自己生成，防路径穿越。
- 大小限制框架不默认管：读的时候累计字节数，超限抛 413，别等整份读完才发现。

## 分段学

### 看图学示例

```python
@app.post("/upload")
async def upload(file: UploadFile):
    content = await file.read()
    return {"filename": file.filename, "size": len(content)}

@app.post("/upload-many")
async def upload_many(files: list[UploadFile]):
    return [{"filename": f.filename} for f in files]
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
@app.post(&quot;/upload&quot;)<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">async def upload(file: UploadFile):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">content = await file.read()</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;filename&quot;: file.filename, &quot;size&quot;: len(content)}<br>
<br>
@app.post(&quot;/upload-many&quot;)<br>
async def upload_many(<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">files: list[UploadFile]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return [{&quot;filename&quot;: f.filename} for f in files]
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">file: UploadFile</b>：上传文件用 UploadFile，有 filename/content_type 和异步读方法。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">await file.read()</b>：异步读文件内容，大文件别一次全读进内存，要分块。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">list[UploadFile]</b>：多文件同名字段用列表接收，前端重复 append 同一键。</span></div></div>
</div>

## 项目对照（agent-starter）

- Agent 将来支持「上传文档让它读」时，入口就是 `UploadFile`：读内容、切分、喂模型，文件名只作展示不作路径。
- 上传内容进模型前要限大小与类型，防超大文件把上下文和内存一起撑爆。
- 类比 Spring：`MultipartFile` 对应 `UploadFile`，`getOriginalFilename()` 同样不可信，处理原则一致。
- 示例用内存字节自测，不落盘；真实落盘要写到受控目录并生成随机文件名。

## 一问一答

1. `UploadFile` 和 `bytes` 怎么选？
2. 为什么不能直接用客户端传的 filename 拼落盘路径？
3. 多文件上传客户端怎么发？

<details><summary>答案</summary>

1. 默认 UploadFile（有元信息、可分块）；bytes 只适合确定很小的文件。
2. 文件名可含 `../` 等路径穿越片段，且可与已有文件冲突，必须自己生成存储名。
3. 同名字段重复发送，TestClient 用列表 of 三元组，字段名与参数名一致。

</details>

## 总结

- `UploadFile` 带 `filename`、`content_type` 和类文件对象，`await file.read()` 读内容。
- `Annotated[bytes, File()]` 把整个文件读进内存，只适合小文件，拿不到文件名和类型。
- **优先 `UploadFile`**：有元信息、能分块、底层是 spooled 临时文件，大文件不爆内存。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/request-files/
下一节 23 讲文件与普通表单字段同传。
