---
title: "路径参数数值校验 ⭐（12 周计划必学）"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 8
slug: stage1-detail-06-path-params-numeric-validations
summary: "官方链接：https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 06-path-params-numeric-validations</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/">https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/</a></small>

路径参数除了转类型，还能限定数值范围：id 必须为正、页码不能为 0。用 `Annotated[int, Path(gt=0)]` 把范围校验写进声明。

## 本节目标

- 能用 Path 写数值范围校验并预判边界
- 知道 Query 数值校验与 Path 同构
- 能区分 422 格式层与 404 业务层

## 核心要点速览

- **`Path()` 是路径参数版的 Query()**：`Annotated[int, Path(gt=0)]` 表示该路径参数必须大于 0。
- **数值约束四件套**：`gt` 大于、`ge` 大于等于、`lt` 小于、`le` 小于等于，对 int/float 都适用。
- **不满足范围返回 422**，和类型转换失败一样在进函数前拦截，detail 的 loc 指向 path。
- **Path() 也能带 title/description** 进文档，说明这个 id 是什么。
- **查询参数的数值校验同理用 Query(gt=...)**：如 limit 限定 1~100，防一次拉爆，写法与 Path 完全一致只是换函数名。
- **浮点参数同样可限范围**：如 temperature 路径/查询参数 ge=0, le=2。
- **范围校验不替代业务校验**：id>0 是格式层；id 对应的记录存不存在是业务层，要自己查后抛 404。

## 分段学

### gt/ge/lt/le 的组合

四个约束可任意组合：`Path(ge=1, le=100)` 是闭区间，`Path(gt=0, lt=1)` 是开区间，混搭也行。

约束会写进 OpenAPI 的 minimum/maximum/exclusiveMinimum，/docs 和客户端生成工具都认。

对 float 参数同样有效，如 `Path(ge=0.0, le=1.0)` 限定概率值。

### Path 与 Query 的分工再确认

参数在路径模板里用 Path()，在问号后面用 Query()，用错了校验不生效或直接报错。

两者参数集几乎一致（数值约束、title、description、deprecated），差别在字符串校验：Path 参数是路径段，min_length 等也能用但少见。

记住 Annotated 模式统一：`Annotated[类型, 来源函数(规则)]`，后面 Body/Cookie/Header 全同构。

```python
call_id: Annotated[int, Path(gt=0)]        # 路径里
limit:   Annotated[int, Query(ge=1, le=100)] = 10  # 问号后
```

### 校验分层意识

格式层（类型、范围、长度、正则）交给框架声明式校验，非法直接 422。

业务层（记录存在、权限、状态允许）写在函数里，抛 HTTPException 给 404/403/409。

分层的好处：函数体只面对合法数据，业务代码不用先写一堆 if 挡非法输入。

### 完整示例

示例中，它用 TestClient 自测并打印结果，核心片段：

```python
from typing import Annotated
from fastapi import Path, Query

@app.get("/calls/{call_id}")
def get_call(call_id: Annotated[int, Path(gt=0, title="调用记录 ID")]):
    return {"call_id": call_id}

@app.get("/calls")
def list_calls(limit: Annotated[int, Query(ge=1, le=100)] = 10):
    return {"limit": limit}
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from typing import Annotated<br>
from fastapi import Path, Query<br>
<br>
@app.get(&quot;/calls/{call_id}&quot;)<br>
def get_call(call_id: <span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">Annotated[int, Path(gt=0, title=&quot;调用记录 ID&quot;)]</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;call_id&quot;: call_id}<br>
<br>
@app.get(&quot;/calls&quot;)<br>
def list_calls(limit: <span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">Annotated[int, Query(ge=1, le=100)] = 10</span>):<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;limit&quot;: limit}
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">Path(gt=0)</b>：路径参数数值校验：必须大于 0，title 会进 /docs 说明。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">Query(ge=1, le=100) = 10</b>：查询参数范围 1~100 且有默认值 10，超范围 422。</span></div></div>
</div>

### 常见坑

- Path/Query 用反，校验静默不生效。
- gt/ge 混淆，边界值 0 该过不过或不该过过了。
- 以为范围校验能挡住不存在的 id，忘了业务层 404。
- limit 不封顶被传天文数字。

## 项目对照（agent-starter）

- 以后 /calls/{call_id}、/sessions/{session_id} 都应加 Path(gt=0)，负数 id 直接 422 不进业务代码。
- 历史列表 limit 用 Query(ge=1, le=100) 封顶，这是防滥用的基本功。
- temperature 若做查询参数，ge=0/le=2 与 LLM 接口的合法范围对齐，非法值在自家接口就拦掉。
- ⭐ 项要求落进项目：学完本节后，对照 app.py 找到对应代码行，能讲清它为什么这样写、改错会怎样，才算过关。

## 一问一答

1. Path(gt=0) 与 Path(ge=0) 区别？
   <details><summary>看答案</summary>
   gt 严格大于 0（0 不合法），ge 大于等于 0（0 合法）。
   </details>
2. id 合法但记录不存在，返回 422 还是 404？
   <details><summary>看答案</summary>
   404；422 是格式/范围校验，存在性是业务校验自己抛 HTTPException。
   </details>
3. limit 封顶用哪个函数？
   <details><summary>看答案</summary>
   查询参数用 Query(ge=1, le=100)，规则参数与 Path 相同。
   </details>

## 总结

- **`Path()` 是路径参数版的 Query()**：`Annotated[int, Path(gt=0)]` 表示该路径参数必须大于 0。
- **数值约束四件套**：`gt` 大于、`ge` 大于等于、`lt` 小于、`le` 小于等于，对 int/float 都适用。
- **不满足范围返回 422**，和类型转换失败一样在进函数前拦截，detail 的 loc 指向 path。

- [ ] 能用 Path 写数值范围校验并预判边界
- [ ] 知道 Query 数值校验与 Path 同构
- [ ] 能区分 422 格式层与 404 业务层
