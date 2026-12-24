---
title: "SQL 数据库：用 SQLAlchemy 存会话与消息 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（详细版）
seriesOrder: 43
slug: stage1-detail-41-sql-databases
summary: "Agent 的会话历史、工具调用记录都要落库。这一节用 SQLAlchemy 把模型（表结构）、会话（连接）、Schema（接口形状）三件事分清。"
---

<small>清单：<a href="https://code-chenxi.github.io/agent-starter/docs/learning/fastapi-prerequisites.html">阶段1 41-sql-databases</a> · 官方：<a href="https://fastapi.tiangolo.com/tutorial/sql-databases/">https://fastapi.tiangolo.com/tutorial/sql-databases/</a></small>

Agent 的会话历史、工具调用记录都要落库。这一节用 SQLAlchemy 把**模型（表结构）、会话（连接）、Schema（接口形状）**三件事分清。
官方教程现以 SQLModel 为主线，本材料用已装的 SQLAlchemy 2.0 写法，概念一一对应：表模型、引擎、会话依赖、CRUD 路由。

## 本节目标

- 能建 engine/Session 和 ORM 模型
- 知道会话按请求开闭
- 能声明一对多 relationship

## 核心要点速览

- **引擎与会话分工**：`create_engine` 管连接池（全应用一个）；`Session` 是一次工作单元（每请求一个），用完关闭。类比 Java 的 DataSource 与 EntityManager。
- **get_db 是 yield 依赖**：`def get_db(): db = SessionLocal(); try: yield db; finally: db.close()`，33 节的 yield 依赖在这里落地，保证连接回收。
- **表模型与接口 Schema 分开**：ORM 模型（`Mapped[...]`）定义表；Pydantic Schema 定义请求/响应形状。创建用 `XCreate`，返回用带 `id` 的 `XOut`，互不污染。
- **写操作三步**：`db.add(obj)` → `db.commit()` → `db.refresh(obj)` 拿回自增 id。忘了 commit 数据不落库；异常时 `db.rollback()`。
- **查询用 select()**：SQLAlchemy 2.0 风格：`db.scalars(select(Message).where(...).offset(skip).limit(limit)).all()`，分页参数照旧用查询参数校验。
- **关系用 relationship**：会话一对多消息：外键 `ForeignKey` + `relationship(back_populates=...)`，查会话时顺带拿消息，注意 N+1 时用 `selectinload` 预加载。
- **SQLite 起步、结构可迁移**：本地用 SQLite 文件零配置；连接串换成 PostgreSQL 即可迁移大半。表结构变更用 Alembic 迁移，不要靠删库重建。
- **from_attributes 读 ORM 对象**：响应 Schema 设 `model_config = ConfigDict(from_attributes=True)`，FastAPI 才能把 ORM 对象转成响应 JSON。

## 分段学

### 代码骨架

先看骨架，再逐节拆解。

```python
from sqlalchemy import ForeignKey, create_engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, sessionmaker

engine = create_engine("sqlite:///./agent.db", connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False)

class Base(DeclarativeBase):
    pass

class Conversation(Base):
    __tablename__ = "conversations"
    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(default="")
    messages: Mapped[list["Message"]] = relationship(back_populates="conversation")

class Message(Base):
    __tablename__ = "messages"
    id: Mapped[int] = mapped_column(primary_key=True)
    conversation_id: Mapped[int] = mapped_column(ForeignKey("conversations.id"))
    role: Mapped[str]
    content: Mapped[str]
    conversation: Mapped[Conversation] = relationship(back_populates="messages")

Base.metadata.create_all(engine)  # 仅起步阶段，正式项目用 Alembic 迁移
```

<div style="text-align:center;font-family:'JetBrains Mono','Noto Sans SC','PingFang SC','Microsoft YaHei',ui-monospace,monospace;margin:18px 0">
<div style="display:inline-block;text-align:left;max-width:100%;box-sizing:border-box;font-size:13.5px;line-height:2.1;background:rgba(127,127,127,.08);border:1px solid rgba(127,127,127,.35);border-radius:10px;padding:14px 16px;overflow-x:auto;white-space:nowrap">
from sqlalchemy import ForeignKey, create_engine<br>
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship, sessionmaker<br>
<br>
<span style="border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);color:#2563eb;border-radius:7px;padding:2px 6px;font-weight:700">engine = create_engine(&quot;sqlite:///./agent.db&quot;, connect_args={&quot;check_same_thread&quot;: False})</span><br>
<span style="border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);color:#16a34a;border-radius:7px;padding:2px 6px;font-weight:700">SessionLocal = sessionmaker(bind=engine, autoflush=False)</span><br>
<br>
class Base(DeclarativeBase):<br>
&nbsp;&nbsp;&nbsp;&nbsp;pass<br>
<br>
<span style="border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);color:#9333ea;border-radius:7px;padding:2px 6px;font-weight:700">class Conversation(Base):</span><br>
&nbsp;&nbsp;&nbsp;&nbsp;__tablename__ = &quot;conversations&quot;<br>
&nbsp;&nbsp;&nbsp;&nbsp;id: Mapped[int] = mapped_column(primary_key=True)<br>
&nbsp;&nbsp;&nbsp;&nbsp;title: Mapped[str] = mapped_column(default=&quot;&quot;)<br>
&nbsp;&nbsp;&nbsp;&nbsp;<span style="border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);color:#ea580c;border-radius:7px;padding:2px 6px;font-weight:700">messages: Mapped[list[&quot;Message&quot;]] = relationship(back_populates=&quot;conversation&quot;)</span><br>
<br>
class Message(Base):<br>
&nbsp;&nbsp;&nbsp;&nbsp;__tablename__ = &quot;messages&quot;<br>
&nbsp;&nbsp;&nbsp;&nbsp;id: Mapped[int] = mapped_column(primary_key=True)<br>
&nbsp;&nbsp;&nbsp;&nbsp;conversation_id: Mapped[int] = mapped_column(ForeignKey(&quot;conversations.id&quot;))<br>
&nbsp;&nbsp;&nbsp;&nbsp;role: Mapped[str]<br>
&nbsp;&nbsp;&nbsp;&nbsp;content: Mapped[str]<br>
&nbsp;&nbsp;&nbsp;&nbsp;conversation: Mapped[Conversation] = relationship(back_populates=&quot;messages&quot;)<br>
<br>
Base.metadata.create_all(engine)  # 仅起步阶段，正式项目用 Alembic 迁移
</div>
<div style="margin-top:14px;display:grid;gap:9px;line-height:1.55;text-align:left"><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #2563eb;background:rgba(37,99,235,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#2563eb">create_engine</b>：引擎管连接池，SQLite 要关同线程检查才能跨线程用。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #16a34a;background:rgba(22,163,74,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#16a34a">sessionmaker</b>：会话工厂：每个请求开一个 Session，用完关闭（配 yield 依赖）。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #9333ea;background:rgba(147,51,234,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#9333ea">class Conversation(Base)</b>：ORM 模型类对应一张表，字段用 Mapped 声明类型。</span></div><div style="display:flex;gap:9px;align-items:flex-start"><span style="flex:none;width:16px;height:16px;border:2.5px dashed #ea580c;background:rgba(234,88,12,.16);border-radius:5px;margin-top:2px"></span><span><b style="color:#ea580c">relationship</b>：一对多关系声明，back_populates 双向关联。</span></div></div>
</div>

### 三件套：引擎、会话工厂、get_db

```python
engine = create_engine("sqlite:///./agent.db",
                       connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(bind=engine, autoflush=False)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

`check_same_thread=False` 是 SQLite 在多线程（FastAPI 线程池跑同步路由）下的必要参数，换 PostgreSQL 就不需要。路由里 `db: Annotated[Session, Depends(get_db)]` 拿到会话，请求结束依赖的 finally 自动关闭。注意：同步 SQLAlchemy 配同步路由（`def`）没问题；若路由是 `async def` 却用同步会话，会阻塞事件循环——要么全同步，要么上异步引擎（`create_async_engine`），别混。

### 表模型：Mapped 注解写法

SQLAlchemy 2.0 用 `Mapped[类型]` + `mapped_column` 声明列，类型标注同时给编辑器和 ORM 用，和 Pydantic 的体验接近。主键、外键、默认值、索引都在列上声明。`Base.metadata.create_all(engine)` 按模型建表，适合起步和测试；表结构一旦要演进（加列、改类型），正式做法是 Alembic 生成迁移脚本，`create_all` 不会修改已存在的表。

### Schema 分层：Create 与 Out

```python
class MessageCreate(BaseModel):
    role: str
    content: str

class MessageOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    conversation_id: int
    role: str
    content: str
```

创建时客户端不该传 `id`（数据库生成），返回时必须带 `id`。两个 Schema 把这件事写死在类型里。`from_attributes=True` 允许 Pydantic 从 ORM 对象的属性读值，否则它只认字典，响应会 500。这和 36 节 User/UserInDB 分开是同一个思想：**存储形状 ≠ 接口形状**。

### CRUD 路由的固定套路

```python
@app.post("/conversations/{cid}/messages", response_model=MessageOut, status_code=201)
def create_message(cid: int, payload: MessageCreate,
                   db: Annotated[Session, Depends(get_db)]):
    conv = db.get(Conversation, cid)
    if conv is None:
        raise HTTPException(404, "会话不存在")
    msg = Message(conversation_id=cid, **payload.model_dump())
    db.add(msg); db.commit(); db.refresh(msg)
    return msg
```

套路：先查父资源不存在 404；构造 ORM 对象；add/commit/refresh；返回对象由 response_model 转 JSON。列表接口加 `skip/limit` 分页并给 limit 上限，防止一次拉全表。

### 关系与 N+1

`relationship` 让 `conversation.messages` 直接拿到消息列表，ORM 在背后发查询。坑在列表场景：查 100 个会话再逐个访问 `.messages`，会多发 100 条 SQL（N+1）。解法是查询时预加载：`select(Conversation).options(selectinload(Conversation.messages))`，两条 SQL 搞定。先记住症状——接口随数据量线性变慢且日志里 SQL 刷屏——再对症下药。

### 事务与异常

一个请求内的多次写操作应在一个事务里：全部成功才 commit，中途异常 rollback，避免半成品数据。Session 默认开启事务，commit 即提交。唯一约束冲突等 `IntegrityError` 要捕获转成 409 之类的语义化响应，别让 500 裸奔到前端。批量导入等长事务要拆小，别长时间占连接。

### 示例验证点

示例用 SQLite 内存库（StaticPool 保证同一连接）建会话与消息表，验证：建会话 201、往会话加两条消息、按会话查消息列表分页、给不存在的会话加消息 404。内存库跑完即弃，不污染项目目录，测试里也推荐这套（49 节）。

### 常见坑

- 全局共用一个 Session，多请求串数据且连接不回收。
- 忘了 commit，接口返回成功但重启后数据没了。
- 响应 Schema 漏 `from_attributes=True`，返回 ORM 对象时 500。
- `async def` 路由里用同步 Session，阻塞事件循环。
- 靠 `create_all` 改表结构，已存在的表不会被更新，正式项目用 Alembic。

### 官方示意图

![SQL 数据库示例文档展示（一）](/post-images/fastapi-official/41-sql-databases-image01.png)

<small>图：SQL 数据库示例文档展示（一）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/sql-databases/](https://fastapi.tiangolo.com/tutorial/sql-databases/)</small>

![SQL 数据库示例文档展示（二）](/post-images/fastapi-official/41-sql-databases-image02.png)

<small>图：SQL 数据库示例文档展示（二）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/sql-databases/](https://fastapi.tiangolo.com/tutorial/sql-databases/)</small>

## 项目对照（agent-starter）

agent-starter 落库设计（可直接照此建表）：`conversations(id, username, title, created_at)`、`messages(id, conversation_id, role, content, created_at)`、
`tool_calls(id, message_id, tool, args_json, result_json)`。`/agent` 流程变为：验 JWT 拿用户（38 节）→ 建/取会话 → 存用户消息 → 调模型与工具 → 存回复与工具调用 → 返回。username 列让每人只能查自己的会话；created_at 给历史排序和评估回放用。SQLite 文件放项目目录起步，部署时连接串切 PostgreSQL，模型代码不动。

## 一问一答

1. get_db 为什么用 yield 依赖？
2. N+1 是什么、怎么解？
3. 同步 Session 能放进 async 路由吗？

<details><summary>答案</summary>

1. 请求结束时 finally 关闭会话，回收连接，异常路径也不漏。
2. 列表逐项触发子查询；用 selectinload 预加载。
3. 不能，会阻塞事件循环；同步路由配同步会话，或换异步引擎。

</details>

## 总结

- **引擎与会话分工**：`create_engine` 管连接池（全应用一个）。
- **get_db 是 yield 依赖**：`def get_db(): db = SessionLocal(); try: yield db; finally: db.close()`，33 节的 yield 依赖在这里落地，保证连接回收。
- **表模型与接口 Schema 分开**：ORM 模型（`Mapped[...]`）定义表。
