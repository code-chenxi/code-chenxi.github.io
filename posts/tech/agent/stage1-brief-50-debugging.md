---
title: "调试：断点、日志与定位问题的方法"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 52
slug: stage1-brief-50-debugging
summary: "接口不对时别靠猜。调试三件套：看状态码与 detail、打日志、下断点。FastAPI 的校验错误和异常信息本身就写得很清楚，先读它。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 50-debugging</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/debugging/">https://fastapi.tiangolo.com/tutorial/debugging/</a></small>

接口不对时别靠猜。调试三件套：**看状态码与 detail、打日志、下断点**。FastAPI 的校验错误和异常信息本身就写得很清楚，先读它。 本节讲本地调试流程：uvicorn 热重载、breakpoint()、IDE 断点、TestClient 复现，以及哪些调试手段不能带上生产。

## 本节目标

- 能用 logging 打关键日志
- 能用 breakpoint 进 pdb 调试
- 知道按状态码定位问题环节

## 核心要点速览

- **先读错误响应**：422 的 detail 精确指出哪个字段什么问题；500 看服务端 traceback 最后一行。多数问题读完就定位了。
- **uvicorn --reload 开发**：`uvicorn app:app --reload` 改代码自动重启；生产环境绝不用 reload（性能与稳定性）。
- **breakpoint() 下断点**：代码里写 `breakpoint()`，运行到此处进 pdb：`n` 下一行、`s` 步入、`p 变量` 查看、`c` 继续、`l` 看上下文。
- **IDE 断点更顺手**：VS Code/PyCharm 配调试启动 uvicorn，图形化看变量与调用栈；openidea 里给 app 配一个 Debug 运行配置即可。
- **日志代替 print**：用 `logging` 分级输出（DEBUG/INFO/WARNING/ERROR），带时间与模块名；print 调试完容易忘删且无分级。
- **TestClient 复现最小化**：把出问题请求写成一条测试用例复现，修完它就变成回归测试（49 节），一举两得。
- **raise_server_exceptions=False**：想看 500 响应长什么样时关掉异常直抛；平时保持默认让 traceback 直接暴露。
- **文档页在线试调**：`/docs` 里直接发请求看真实响应与校验提示，排查参数形状问题最快。

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/debugging/)。

你可以在编辑器中连接调试器，例如使用 Visual Studio Code 或 PyCharm。

在你的 FastAPI 应用中直接导入 `uvicorn` 并运行：

app = FastAPI()

官方本节结构：

- 调用 `uvicorn`
- 关于 `__name__ == "__main__"`
- 使用你的调试器运行代码

## 代码标注图（增补）

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
import logging<br>
from fastapi import FastAPI<br>
<br>
logging.basicConfig(level=logging.INFO)<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">logger = logging.getLogger(__name__)</span><br>
app = FastAPI()<br>
<br>
@app.post(&quot;/agent&quot;)<br>
async def agent(payload: dict):<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">logger.info(&quot;收到请求: %s&quot;, payload)</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700"># breakpoint()</span>  # 取消注释：运行到此处进 pdb，p payload 查看，c 继续<br>
&nbsp;&nbsp;&nbsp;&nbsp;text = payload.get(&quot;text&quot;, &quot;&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;return {&quot;echo&quot;: text}
</div>

## 项目对照（agent-starter）（增补）

agent-starter 调试习惯：接口异常先看 detail 与 traceback；逻辑不对在工具执行处下断点看模型给的参数；
复现后补一条回归测试进 tests/test_app.py。模型输出不稳定类问题靠日志记录原始输出，事后回放分析。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

1. 422 响应先看哪里？
2. breakpoint() 进 pdb 后常用命令？
3. 为什么生产不用 --reload？

<details><summary>答案</summary>

1. detail 数组，指出字段位置与错误原因。
2. n 下一行、s 步入、p 变量、c 继续。
3. 文件监听开销与自动重启风险，生产用多 worker 稳定运行。

</details>

## 总结

- **先读错误响应**：422 的 detail 精确指出哪个字段什么问题。
- **uvicorn --reload 开发**：`uvicorn app:app --reload` 改代码自动重启。
- **breakpoint() 下断点**：代码里写 `breakpoint()`，运行到此处进 pdb：`n` 下一行、`s` 步入、`p 变量` 查看、`c` 继续、`l` 看上下文。
