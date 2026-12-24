---
title: "JSON 编码器 jsonable_encoder"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 28
slug: stage1-brief-26-encoder
summary: "jsonable_encoder 把模型、datetime、UUID、Decimal、set 等递归转成 JSON 兼容类型，存进只认 JSON 的存储前先过一遍它。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 26-encoder</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/encoder/">https://fastapi.tiangolo.com/tutorial/encoder/</a></small>

**`jsonable_encoder` 把模型、datetime、UUID、Decimal、set 等递归转成 JSON 兼容类型**，存进只认 JSON 的存储前先过一遍它。

## 本节目标

- 能说清哪些类型不能直接 JSON 序列化，jsonable_encoder 如何处理。
- 知道什么时候框架自动编码、什么时候必须手动调。
- 理解编码单向性与读回还原的方式，留意 Decimal 精度细节。

## 核心要点速览

- JSON 只认 dict/list/str/int/float/bool/None；`datetime`、`UUID`、`Decimal`、`set`、Pydantic 模型都不能直接 `json.dumps`。
- `jsonable_encoder(obj)` 递归转换：datetime→ISO 字符串、UUID→字符串、set→list、模型→dict，嵌套结构一并处理。
- 典型场景：存进文档型/NoSQL 存储（只接受 JSON 类型）、写 JSON 文件、拼日志、传给只认 JSON 的下游。
- 接口直接 `return` 模型或含 datetime 的 dict 时框架自动编码，**不需要手动调**；手动调是给「不经响应通道」的场合。
- 细节：裸 `Decimal` 编成 float，模型里的 `Decimal` 字段编成字符串保精度——金额场景要留意，别默认 float。
- 转换是单向的：编码后 datetime 变字符串，读回来要靠模型校验还原（`Model.model_validate(stored)`）。
- 可传 `exclude`/`by_alias` 等参数控制字段，与 `model_dump` 的选项相通。
- 它解决的是「类型兼容」不是「校验」：数据合不合法仍靠 Pydantic 模型把关。
- 类比 Java：Jackson 的 `ObjectMapper.convertValue` 把对象转 Map，思路相同。

## 分段学

### 看图学示例

```python
from fastapi.encoders import jsonable_encoder

task = Task(id=uuid.uuid4(), title="写周报",
            created_at=datetime.now(timezone.utc),
            price=Decimal("19.90"), tags={"work"})
stored = jsonable_encoder(task)   # 纯 dict/str/list，可 json.dumps
fake_db[stored["id"]] = stored
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi.encoders import jsonable_encoder<br>
<br>
task = Task(id=uuid.uuid4(), title=&quot;写周报&quot;,<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;created_at=datetime.now(timezone.utc),<br>
&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">price=Decimal(&quot;19.90&quot;)</span>, tags={&quot;work&quot;})<br>
stored = <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">jsonable_encoder(task)</span>   # 纯 dict/str/list，可 json.dumps<br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">fake_db[stored[&quot;id&quot;]] = stored</span>
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">jsonable_encoder(task)</b>：把 UUID/datetime/Decimal/set 等转成纯 dict/str/list，可直接 json.dumps 存库。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">stored[&quot;id&quot;]</b>：编码后 id 已是字符串，能当字典键和 JSON 字段。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">Decimal</b>：金额用 Decimal 防浮点误差，编码器负责转成可序列化形式。</span></div></div>
</div>

## 项目对照（agent-starter）

- Agent 会话/任务若存 JSON 文件或文档型存储，落盘前用它编码，读回用模型 `model_validate` 还原。
- 工具结果里常混 datetime、Decimal 等类型，写日志或回前端前统一编码，避免序列化报错。
- 与 `model_dump(mode="json")` 的分工：纯模型用后者，混合结构（dict 里嵌模型、set、UUID）用 jsonable_encoder 更顺手。
- 不要在每个 return 前手动编码，框架已自动做，重复编码只添乱。

## 一问一答

1. 接口 return 含 datetime 的 dict，为什么不用手动编码？
2. 什么场合必须手动调 jsonable_encoder？
3. 编码后的数据读回来怎么还原成模型？

<details><summary>答案</summary>

1. 框架响应通道自动做 JSON 编码，手动调是重复劳动。
2. 不经响应通道时：存 JSON 型存储、写文件、拼日志、传下游。
3. `Model.model_validate(stored)`，字符串会被校验转换回 datetime/UUID 等类型。

</details>

## 总结

- JSON 只认 dict/list/str/int/float/bool/None。
- `jsonable_encoder(obj)` 递归转换：datetime→ISO 字符串、UUID→字符串、set→list、模型→dict，嵌套结构一并处理。
- 典型场景：存进文档型/NoSQL 存储（只接受 JSON 类型）、写 JSON 文件、拼日志、传给只认 JSON 的下游。

## 延伸

官方链接：https://fastapi.tiangolo.com/tutorial/encoder/
下一节 27 讲 PUT 全量替换与 PATCH 部分更新的区别。
