---
column: Python Agent
series: FastAPI 学习笔记
seriesOrder: 1
title: FastAPI 依赖注入：用 Spring 的脑子理解 Depends
date: 2026-12-16
category: 技术
tags: [FastAPI, Python, Spring]
summary: Java 开发者学 FastAPI，依赖注入是最容易卡住的地方。其实 Depends 就是把 @Autowired 换成了函数参数。
---

## 先说结论

在 Spring 里，依赖是框架帮你 `new` 好塞进来的；在 FastAPI 里，依赖是一个**普通函数**，你把它写进参数默认值，框架每次请求时调用它，把返回值塞给你。

```python
from fastapi import Depends, FastAPI

app = FastAPI()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/users")
def list_users(db=Depends(get_db)):
    return db.query(User).all()
```

对照 Spring 看：

- `Depends(get_db)` ≈ `@Autowired`，只是注入点从字段变成了参数
- `yield` 前面是初始化，后面是 `@PreDestroy`，请求结束自动清理
- 依赖可以嵌套：`get_current_user` 依赖 `get_token`，≈ Bean 之间互相引用

## 为什么值得用

1. **可测试**：测试时用 `app.dependency_overrides` 换掉真依赖，≈ Spring 的 `@MockBean`。
2. **复用横切逻辑**：鉴权、分页参数、限流都写成依赖，路由函数只管业务。
3. **没有魔法**：依赖就是函数，断点能跟进去，不像反射注入那么黑盒。

## 一个坑

依赖函数默认每个请求只执行一次（带缓存），子依赖被多处引用也只跑一遍。需要每次都执行时传 `Depends(fn, use_cache=False)`。

这篇是示例文章，可删。
