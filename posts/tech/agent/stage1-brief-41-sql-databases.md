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

Agent 的会话历史、工具调用记录都要落库。这一节用 SQLAlchemy 把**模型（表结构）、会话（连接）、Schema（接口形状）**三件事分清。 官方教程现以 SQLModel 为主线，本材料用已装的 SQLAlchemy 2.0 写法，概念一一对应：表模型、引擎、会话依赖、CRUD 路由。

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

## 官方要点提炼

> 提炼自 FastAPI 官方中文教程对应页，完整原文见详细版与[官方页（MIT 许可）](https://fastapi.tiangolo.com/zh/tutorial/sql-databases/)。

**FastAPI** 并不要求你使用 SQL（关系型）数据库。你可以使用你想用的**任何数据库**。

这里，我们来看一个使用 [SQLModel](https://sqlmodel.tiangolo.com/) 的示例。

**SQLModel** 基于 [SQLAlchemy](https://www.sqlalchemy.org/) 和 Pydantic 构建。它由 **FastAPI** 的同一作者制作，旨在完美匹配需要使用**SQL 数据库**的 FastAPI 应用程序。

官方本节结构：

- 安装 `SQLModel`
- 创建含有单一模型的应用
- 创建模型
- 创建引擎（Engine）
- 创建表
- 创建会话（Session）依赖项
- 在启动时创建数据库表
- 创建 Hero
- 读取 Hero
- 读取单个 Hero
- 删除单个 Hero
- 运行应用
- 使用多个模型更新应用
- 创建多个模型
- 使用 `HeroCreate` 创建并返回 `HeroPublic`
- 使用 `HeroPublic` 读取 Hero
- 使用 `HeroPublic` 读取单个 Hero
- 使用 `HeroUpdate` 更新单个 Hero
- （再次）删除单个 Hero
- （再次）运行应用
- 总结

## 代码标注图（增补）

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

## 项目对照（agent-starter）（增补）

agent-starter 现在无状态，聊完就忘。落库后：每次 `/agent` 调用先建/找会话，用户消息、工具调用、模型回复各存一条 Message，
前端就能拉历史、继续对话；评估时也能回放真实调用记录。这正是 12 周计划里持久化那一周的地基。

## 动手任务（增补）

在 Windows 的 `main.py` 里做，做完再往下学：

1. 把本节官方示例代码抄进 `main.py`（或在上一节代码上改），`fastapi dev main.py` 启动，浏览器打开 http://127.0.0.1:8000/docs 亲自调一次本节接口，看真实返回。
2. 故意改错一处（参数类型、路径或字段名），先预测状态码（200 / 404 / 422），再刷新验证，预测错了回官方原文找原因。
3. 答下面一问一答，不看答案先口头讲一遍，讲不顺的地方就是没懂的地方。

## 一问一答（增补）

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
