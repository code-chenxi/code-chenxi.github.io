---
title: "测试 WebSockets"
date: 2026-12-18
category: Agent进阶
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段 2 高级用户指南
seriesOrder: 24
slug: stage2-23-testing-websockets
summary: "官方：https://fastapi.tiangolo.com/advanced/testing-websockets/"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段2 23-testing-websockets</a> · 官方：<a href="https://fastapi.tiangolo.com/zh/advanced/testing-websockets/（MIT">https://fastapi.tiangolo.com/zh/advanced/testing-websockets/（MIT</a></small>

许可）

## 本节目标

- 能用 TestClient 的 websocket_connect 连上端点测试
- 能在连接里 send_text 并断言 receive_text 的回复
- 知道 WebSocket 测试用 TestClient 即可、不必起真实服务器

你可以使用同一个 `TestClient` 来测试 WebSockets。

为此，在 `with` 语句中使用 `TestClient` 连接到 WebSocket：

```python
from fastapi import FastAPI
from fastapi.testclient import TestClient
from fastapi.websockets import WebSocket

app = FastAPI()

@app.get("/")
async def read_main():
    return {"msg": "Hello World"}

@app.websocket("/ws")
async def websocket(websocket: WebSocket):
    await websocket.accept()
    await websocket.send_json({"msg": "Hello WebSocket"})
    await websocket.close()

def test_read_main():
    client = TestClient(app)
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"msg": "Hello World"}

def test_websocket():
    client = TestClient(app)
    with client.websocket_connect("/ws") as websocket:
        data = websocket.receive_json()
        assert data == {"msg": "Hello WebSocket"}
```

> **注意：注意**
>
>
> 更多细节请查看 Starlette 的文档：[测试 WebSockets](https://starlette.dev/testclient/#testing-websocket-sessions)。
