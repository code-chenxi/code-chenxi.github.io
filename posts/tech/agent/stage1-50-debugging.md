---
title: "调试：断点、日志与定位问题的方法"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段 1 教程-用户指南
seriesOrder: 52
slug: stage1-50-debugging
summary: "接口不对时别靠猜。调试三件套：看状态码与 detail、打日志、下断点。FastAPI 的校验错误和异常信息本身就写得很清楚，先读它。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 50-debugging</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/debugging/">https://fastapi.tiangolo.com/tutorial/debugging/</a></small>

## 本节目标

- 会把 uvicorn.run 写进应用文件，用 `__name__ == "__main__"` 控制直接运行才启动。
- 能说清直接运行与被其他文件导入时 `__name__` 的区别。
- 会用 VS Code 或 PyCharm 的调试器运行应用并在断点处停下。

<details>
<summary>核心要点速览</summary>

- **先读错误响应**：422 的 detail 精确指出哪个字段什么问题；500 看服务端 traceback 最后一行。多数问题读完就定位了。
- **uvicorn --reload 开发**：`uvicorn app:app --reload` 改代码自动重启；生产环境绝不用 reload（性能与稳定性）。
- **breakpoint() 下断点**：代码里写 `breakpoint()`，运行到此处进 pdb：`n` 下一行、`s` 步入、`p 变量` 查看、`c` 继续、`l` 看上下文。
- **IDE 断点更顺手**：VS Code/PyCharm 配调试启动 uvicorn，图形化看变量与调用栈；openidea 里给 app 配一个 Debug 运行配置即可。
- **日志代替 print**：用 `logging` 分级输出（DEBUG/INFO/WARNING/ERROR），带时间与模块名；print 调试完容易忘删且无分级。
- **TestClient 复现最小化**：把出问题请求写成一条测试用例复现，修完它就变成回归测试（49 节），一举两得。
- **raise_server_exceptions=False**：想看 500 响应长什么样时关掉异常直抛；平时保持默认让 traceback 直接暴露。
- **文档页在线试调**：`/docs` 里直接发请求看真实响应与校验提示，排查参数形状问题最快。

</details>

你可以在编辑器中连接调试器，例如使用 Visual Studio Code 或 PyCharm。

## 调用 `uvicorn`

在你的 FastAPI 应用中直接导入 `uvicorn` 并运行：

```python
import uvicorn
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def root():
    a = "a"
    b = "b" + a
    return {"hello world": b}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

### 关于 `__name__ == "__main__"`

`__name__ == "__main__"` 的主要目的是使用以下代码调用文件时执行一些代码：

```console
$ uv run python myapp.py
```

而当其它文件导入它时并不会被调用，像这样：

```python
from myapp import app
```

#### 更多细节

假设你的文件命名为 `myapp.py`。

如果你这样运行：

```console
$ uv run python myapp.py
```

那么文件中由 Python 自动创建的内部变量 `__name__`，会将字符串 `"__main__"` 作为值。

所以，这一段：

```console
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

会运行。

---

如果你是导入这个模块（文件）就不会这样。

因此，如果你的另一个文件 `importer.py` 像这样：

```python
from myapp import app

# 其他一些代码
```

在这种情况下，`myapp.py` 内部自动创建的变量 `__name__` 不会有值 `"__main__"`。

所以，这一行：

```console
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

不会被执行。

> **注意**
>
> 更多信息请检查 [Python 官方文档](https://docs.python.org/3/library/__main__.html).

## 使用你的调试器运行代码

由于是从代码直接运行的 Uvicorn 服务器，所以你可以从调试器直接调用 Python 程序（你的 FastAPI 应用）。

---

例如，你可以在 Visual Studio Code 中：

- 进入到「调试」面板。
- 「添加配置...」。
- 选中「Python」
- 使用选项 "`Python: Current File (Integrated Terminal)`" 运行调试器。

然后它会使用你的 **FastAPI** 代码开启服务器，停在断点处，等等。

看起来可能是这样：

![VS Code 调试：停在断点处](/post-images/fastapi-official/50-debugging-image01.png)

---

如果使用 PyCharm，你可以：

- 打开「运行」菜单。
- 选中「调试...」。
- 然后出现一个上下文菜单。
- 选择要调试的文件（本例中的 `main.py`）。

然后它会使用你的 **FastAPI** 代码开启服务器，停在断点处，等等。

看起来可能是这样：

![PyCharm 调试：停在断点处](/post-images/fastapi-official/50-debugging-image02.png)

## 总结

- **先读错误响应**：422 的 detail 精确指出哪个字段什么问题。
- **uvicorn --reload 开发**：`uvicorn app:app --reload` 改代码自动重启。
- **breakpoint() 下断点**：代码里写 `breakpoint()`，运行到此处进 pdb：`n` 下一行、`s` 步入、`p 变量` 查看、`c` 继续、`l` 看上下文。
