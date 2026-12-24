---
title: "SQL 数据库：用 SQLAlchemy 存会话与消息 ⭐"
date: 2026-12-18
category: FastAPI开发
tags: [Python, FastAPI, Agent]
column: Python Agent 学习
series: 阶段1 · FastAPI与Agent入门（提炼版）
seriesOrder: 43
slug: stage1-brief-41-sql-databases
summary: "Agent 的会话历史、工具调用记录都要落库。这一节用 SQLAlchemy 把模型（表结构）、会话（连接）、Schema（接口形状）三件事分清。引擎与会话分工：create_engine 管连接池（全应用一个）；"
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

### 看图学示例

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

### 看图学示例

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

### 官方示意图

![SQL 数据库示例文档展示（一）](/post-images/fastapi-official/41-sql-databases-image01.png)

<small>图：SQL 数据库示例文档展示（一）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/sql-databases/](https://fastapi.tiangolo.com/tutorial/sql-databases/)</small>

![SQL 数据库示例文档展示（二）](/post-images/fastapi-official/41-sql-databases-image02.png)

<small>图：SQL 数据库示例文档展示（二）。来源：FastAPI 官方文档（MIT 许可），[https://fastapi.tiangolo.com/tutorial/sql-databases/](https://fastapi.tiangolo.com/tutorial/sql-databases/)</small>

## 项目对照（agent-starter）

agent-starter 现在无状态，聊完就忘。落库后：每次 `/agent` 调用先建/找会话，用户消息、工具调用、模型回复各存一条 Message，
前端就能拉历史、继续对话；评估时也能回放真实调用记录。这正是 12 周计划里持久化那一周的地基。

## 一问一答

1. 为什么每请求一个 Session 而不是全局共用？
2. add 之后为什么还要 commit 和 refresh？
3. 表模型和响应 Schema 为什么分开？

<details><summary>答案</summary>

1. Session 是工作单元且非线程安全，共用会串数据、锁死连接。
2. commit 才落库；refresh 把数据库生成的 id 等字段读回对象。
3. 表结构与接口形状演进节奏不同，且防敏感列被直接暴露。

</details>

## 总结

- **引擎与会话分工**：`create_engine` 管连接池（全应用一个）。
- **get_db 是 yield 依赖**：`def get_db(): db = SessionLocal(); try: yield db; finally: db.close()`，33 节的 yield 依赖在这里落地，保证连接回收。
- **表模型与接口 Schema 分开**：ORM 模型（`Mapped[...]`）定义表。
