---
title: 【Demo】代码块与公式渲染
date: 2026-12-23
category: 技术
column: Python Agent
series: FastAPI 学习笔记
tags: [Python, FastAPI]
summary: 演示文章：验证代码高亮、复制按钮与 KaTeX 公式渲染效果，可删。
---

这篇是演示文章，用来验证文章详情页的代码块与公式优化。

## 代码块

```python
from fastapi import FastAPI, Depends

app = FastAPI()

def get_db():
    yield "db-session"

@app.get("/vehicles/{vin}")
async def vehicle(vin: str, db=Depends(get_db)):
    # 车辆状态查询
    return {"vin": vin, "speed": 60, "db": db}
```

```java
@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {
    @GetMapping("/{vin}")
    public Vehicle get(@PathVariable String vin) {
        return service.findByVin(vin);
    }
}
```

## 公式

行内公式：质能方程 $E = mc^2$，欧拉公式 $e^{i\pi} + 1 = 0$。

块级公式：

$$
\int_{-\infty}^{\infty} e^{-x^2} dx = \sqrt{\pi}
$$

$$
\text{softmax}(z_i) = \frac{e^{z_i}}{\sum_{j=1}^{K} e^{z_j}}
$$
