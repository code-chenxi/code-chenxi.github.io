---
title: "测试：用 TestClient 锁住接口行为 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 51
slug: stage1-brief-49-testing
summary: "TestClient 在进程内直接调 ASGI 应用，不用起服务器、不用占端口，请求响应和真 HTTP 一致。接口测试就靠它加 pytest 断言。项目已有 tests/test_app.py 在用这套。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 49-testing</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/testing/">https://fastapi.tiangolo.com/tutorial/testing/</a></small>

`TestClient` 在进程内直接调 ASGI 应用，不用起服务器、不用占端口，请求响应和真 HTTP 一致。接口测试就靠它加 pytest 断言。
项目已有 `tests/test_app.py` 在用这套。本节把写法系统化：测什么、怎么组织、外部依赖怎么隔离。

## 本节目标

- 能用 TestClient 写接口测试
- 能断言状态码与响应体
- 知道依赖覆盖隔离外部服务

## 核心要点速览

- **TestClient 免起服务**：`client = TestClient(app)` 后 `client.get/post` 直接发请求，返回带 `status_code`、`json()`、`headers` 的响应对象。
- **断言状态码加响应体**：只测 200 不够：响应 JSON 的关键字段、错误时的 detail、响应头都要断言，行为才算锁住。
- **错误路径同样要测**：422 校验失败、401 未认证、404 不存在——错误分支是最容易在重构时被改坏的。
- **pytest 组织用例**：函数名 `test_*` 自动发现；`@pytest.mark.parametrize` 把多组输入压成一个用例；fixture 共享 client 与测试数据。
- **外部依赖要隔离**：调真实模型 API 的代码在测试里 mock 掉（monkeypatch 或依赖覆盖），测试不花钱、不 flaky、不依赖网络。
- **测试数据库独立**：用内存 SQLite 或临时库，`app.dependency_overrides[get_db]` 换掉真库依赖（进阶 25 节细讲），测完即弃。
- **raise_server_exceptions**：默认 True：服务端未捕获异常直接在测试里抛出方便定位；想断言 500 响应时设 False。
- **流式与后台任务可测**：流式响应读全文按行断言（43 节）；后台任务在 TestClient 下会执行完再返回，可直接断言副作用（45 节）。

## 分段学

### 看图学示例

```python
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["mode"] == "mock"

def test_agent_calc():
    r = client.post("/agent", json={"text": "calc 12*8+5"})
    assert r.status_code == 200
    assert r.json()["result"] == "101"

def test_empty_text_rejected():
    r = client.post("/agent", json={"text": "   "})
    assert r.status_code == 422
```

### 看图学示例

```python
from fastapi.testclient import TestClient
from app import app

client = TestClient(app)

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["mode"] == "mock"

def test_agent_calc():
    r = client.post("/agent", json={"text": "calc 12*8+5"})
    assert r.status_code == 200
    assert r.json()["result"] == "101"

def test_empty_text_rejected():
    r = client.post("/agent", json={"text": "   "})
    assert r.status_code == 422
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from fastapi.testclient import TestClient<br>
from app import app<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">client = TestClient(app)</span><br>
<br>
def test_health():<br>
&nbsp;&nbsp;&nbsp;&nbsp;r = client.get(&quot;/health&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;assert r.status_code == 200<br>
&nbsp;&nbsp;&nbsp;&nbsp;assert r.json()[&quot;mode&quot;] == &quot;mock&quot;<br>
<br>
def test_agent_calc():<br>
&nbsp;&nbsp;&nbsp;&nbsp;r = client.post(&quot;/agent&quot;, json={&quot;text&quot;: &quot;calc 12*8+5&quot;})<br>
&nbsp;&nbsp;&nbsp;&nbsp;assert r.status_code == 200<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">assert r.json()[&quot;result&quot;] == &quot;101&quot;</span><br>
<br>
def test_empty_text_rejected():<br>
&nbsp;&nbsp;&nbsp;&nbsp;r = client.post(&quot;/agent&quot;, json={&quot;text&quot;: &quot;   &quot;})<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">assert r.status_code == 422</span>
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">TestClient(app)</b>：进程内调应用，不起服务器不占端口，测法和真请求一致。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">断言响应体</b>：状态码和 JSON 内容都断言，防接口悄悄改形状。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">断言 422</b>：非法输入也要测，校验拒绝是预期行为。</span></div></div>
</div>

## 项目对照（agent-starter）

agent-starter 的 `tests/test_app.py` 已覆盖健康检查、计算器、待办、除零、空输入等用例，是第 1 周的成果。
后续每加一个接口（认证、会话、流式）同步加测试：正常路径、错误路径、权限路径各至少一条，推送前全量跑一遍。

## 一问一答

1. 为什么测试里要 mock 模型 API？
2. 只断言 status_code==200 够吗？
3. raise_server_exceptions=False 何时用？

<details><summary>答案</summary>

1. 避免花钱、网络不稳定与结果不可复现。
2. 不够，响应体字段错了也测不出来。
3. 想断言 500 响应本身而不是让异常抛进测试时。

</details>

## 总结

- **TestClient 免起服务**：`client = TestClient(app)` 后 `client.get/post` 直接发请求，返回带 `status_code`、`json()`、`headers` 的响应对象。
- **断言状态码加响应体**：只测 200 不够：响应 JSON 的关键字段、错误时的 detail、响应头都要断言，行为才算锁住。
- **错误路径同样要测**：422 校验失败、401 未认证、404 不存在——错误分支是最容易在重构时被改坏的。
