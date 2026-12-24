---
title: "JSON 编码器 jsonable_encoder"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 28
slug: stage1-detail-26-encoder
summary: "能说清哪些类型不能直接 JSON 序列化，jsonable_encoder 如何处理。知道什么时候框架自动编码、什么时候必须手动调。理解编码单向性与读回还原的方式，留意 Decimal 精度细节。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 26-encoder</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/encoder/">https://fastapi.tiangolo.com/tutorial/encoder/</a></small>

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

### 问题：JSON 只认少数类型

`json.dumps` 只接受 dict、list、str、int、float、bool、None。业务代码里却到处是 `datetime`、`UUID`、`Decimal`、`set`、Pydantic 模型，直接 dumps 会抛 `TypeError: Object of type datetime is not JSON serializable`。
接口 `return` 时你没遇到这问题，是因为 FastAPI 的响应通道替你编码了。一旦数据不走响应通道——存数据库、写文件、打日志——就得自己处理。

### jsonable_encoder 做什么

```python
from fastapi.encoders import jsonable_encoder

raw = {"when": datetime(2026, 12, 18, 9, 30, tzinfo=timezone.utc),
       "id": uuid.UUID("12345678-1234-5678-1234-567812345678"),
       "amount": Decimal("3.14"), "tags": {"b", "a"}}
encoded = jsonable_encoder(raw)
# {'when': '2026-12-18T09:30:00+00:00', 'id': '12345678-...',
#  'amount': 3.14, 'tags': ['a', 'b']}
```

- 递归转换：嵌套 dict/list 里的特殊类型一并处理，Pydantic 模型转 dict 后继续递归。
- 常见映射：datetime/date→ISO 字符串，UUID→字符串，set/frozenset→list，Enum→其值，bytes→字符串，dataclass→dict。
- 可传 `exclude`、`exclude_unset`、`by_alias` 等参数，语义与 `model_dump` 对应选项相通。

### Decimal 的精度细节

示例里有个值得注意的差别：裸 dict 里的 `Decimal("3.14")` 编成 float `3.14`，而模型字段 `price: Decimal("19.90")` 编成字符串 `"19.90"`。
float 是二进制浮点，金额转 float 会丢精度（如 19.90 变 19.9 甚至长尾小数）；模型路径保留字符串更安全。
**金额类数据**要么走模型字段，要么自己决定编码方式，别默认裸 Decimal 转 float 后再当精确值用。

### 典型场景：存进 JSON 型存储

```python
class Task(BaseModel):
    id: uuid.UUID
    title: str
    created_at: datetime
    price: Decimal
    tags: set[str]

@app.post("/tasks/")
def create_task(title: str):
    task = Task(id=uuid.uuid4(), title=title,
                created_at=datetime.now(timezone.utc),
                price=Decimal("19.90"), tags={"work", "urgent"})
    stored = jsonable_encoder(task)
    fake_db[stored["id"]] = stored
    return stored
```

文档型/NoSQL 存储、JSON 文件、缓存只接受 JSON 兼容类型，落盘前先编码。示例断言了存入的 `fake_db` 可直接 `json.dumps`。
读回来时反向靠模型：`Task.model_validate(stored)`，ISO 字符串转回 datetime、字符串转回 UUID、list 转回 set，校验同时完成。

### 与 model_dump(mode="json") 的分工

- 纯 Pydantic 模型：`task.model_dump(mode="json")` 就够，效果与 jsonable_encoder(task) 基本一致。
- 混合结构：dict 里嵌模型、set、UUID、dataclass 混杂时，jsonable_encoder 一把处理，不必逐层拆。
- 两者都不做校验：数据合不合法是模型构造/校验阶段的事，编码只管类型兼容。

### 常见坑

- **每个 return 前手动编码**：重复劳动，还可能绕过 response_model 过滤（18 节）把敏感字段放出去。
- **金额裸 Decimal 转 float**：精度丢失，见第 3 节。
- **编码后以为还能当模型用**：已是纯 dict，属性访问失效，要么编码前用、要么 model_validate 还原。
- **set 编成 list 后顺序不确定**：需要稳定顺序时编码前先 sorted。
- **用编码代替校验**：脏数据编得再顺也是脏数据，先模型校验再编码。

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

- 会话与任务记录若存 JSON 文件：写入前 jsonable_encoder，读回 model_validate，格式稳定可迁移。
- 工具执行结果写日志时先编码，避免日志代码因 datetime/Decimal 报错反而掩盖业务问题。
- 接口 return 不要手动编码，框架自动做；只在落盘、日志、下游传递处手动调，职责清楚。

## 一问一答

官方链接：https://fastapi.tiangolo.com/tutorial/encoder/

## 总结

- JSON 只认 dict/list/str/int/float/bool/None。
- `jsonable_encoder(obj)` 递归转换：datetime→ISO 字符串、UUID→字符串、set→list、模型→dict，嵌套结构一并处理。
- 典型场景：存进文档型/NoSQL 存储（只接受 JSON 类型）、写 JSON 文件、拼日志、传给只认 JSON 的下游。

- [ ] 能列举五种不能直接 json.dumps 的类型及编码结果。
- [ ] 能说清自动编码与手动编码的场合分工。
- [ ] 知道 Decimal 两种编码结果的差别与金额处理原则。
- [ ] 运行示例，确认类型转换与 fake_db 可 dumps 两处断言通过。
