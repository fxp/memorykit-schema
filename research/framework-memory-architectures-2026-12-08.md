# 主流 Agent 框架的 Memory 架构与 MemoryKit 定位

核查日期：2026-12-08。依据各框架当日公开文档；版本演进可能改变接口。这里比较**持久化与接入架构**，不把框架的 API 名称误作跨产品的记录格式标准。

## 架构对照

| 框架 | 会话内状态 | 跨会话记忆 | 范围、写入和召回 | 对 MemoryKit 的启示 |
| --- | --- | --- | --- | --- |
| [LangGraph](https://docs.langchain.com/oss/python/langgraph/persistence) | Checkpointer 按 `thread_id` 保存图状态和消息，可恢复执行。 | Store 按 namespace + key 保存应用自定义 JSON，可跨 thread 查询；可选语义索引。 | 应用决定 user namespace、何时从会话提取记忆和何时检索。 | `memorykit/2` 可作 Store value 的正文契约；MemoryKit 不能替代 checkpoint。owner/scope 与记录类型是两条独立轴。 |
| [Google ADK](https://adk.dev/sessions/memory/) | `SessionService` 保存单次会话的 events/state。 | `BaseMemoryService` 接收 session/events，并按查询检索长期知识。 | Runner 使用 app、user、session 标识；应用显式调用 `add_session_to_memory`，Agent 通过工具或回调检索。 | 需要“会话 → 候选记忆 → 受控写入”的提升流程和 `MemoryService` 适配器，不能把整个 session 直接当一条永久事实。 |
| [OpenAI Agents SDK](https://openai.github.io/openai-agents-python/sessions/) | Session 在每次 run 前恢复消息历史、之后保存输入、输出和工具调用；后端可替换。 | 核心 Session 主要解决对话连续性，并未规定跨会话事实记录格式。 | `session_id` 选历史；文档明确它本身不认证用户，也不授权访问。 | MemoryKit 应接为独立长期记忆工具/服务；直接把 Vault 当 Session 后端会混淆历史与知识，并丢失类型授权语义。 |
| [AutoGen AgentChat](https://microsoft.github.io/autogen/stable/user-guide/agentchat-user-guide/memory.html) | Agent/Team 管理运行状态和模型上下文。 | 可插拔 `Memory` 协议：`add`、`query`、`update_context`、`clear`、`close`；条目为 `MemoryContent`，含正文、MIME 和元数据。 | 检索结果在模型调用前注入上下文；可接列表、ChromaDB、Redis 等后端。 | `Memory` 适配器最直接，但必须在 `query` 和 `update_context` 前执行 MemoryKit 授权，不能让元数据绕过类型检查。 |
| [CrewAI](https://docs.crewai.com/en/concepts/memory) | 当前统一 `Memory` API 用于 Crew、Agent 和 Flow；旧版短期/长期/实体/外部四分法已被统一 API 取代。 | `remember` 可推断 scope、类别、重要性；`recall` 综合语义、时间和重要性评分。 | 分层 scope、只读 slice 和可替换 StorageBackend；来源可标注。 | scope 和排序是服务/检索层能力；LLM 推断的 scope 不能决定用户的授权类别。密文 Vault 若不建可访问索引，就不能直接复制语义召回。 |

## 提炼出的共同分层

```mermaid
flowchart LR
    A[Agent run] --> B[Session / Checkpoint]
    B --> C[提取与写入决策]
    C --> D[MemoryKit 授权和身份校验]
    D --> E[长期记录: 类型 + 服务元数据 + 加密的 memorykit/2]
    E --> F[授权过滤与检索]
    F --> G[上下文组装]
    G --> A
```

1. **Session / Checkpoint** 是会话历史、临时状态、恢复执行；不同框架已有自己的表示，不应强行转成 `memorykit/2`。
2. **长期记录** 是跨会话可重用的信息。`memorykit/2` 目前只定义解密后的正文和标注；服务另管 ID、owner、类型、写入者和创建时间。
3. **提升策略** 决定从哪些会话事件生成候选记忆，以及是否需要用户确认、去重或合并。Google ADK 的显式 session 导入和 CrewAI 的智能 `remember` 展示了不同策略；这不应写死在记录 schema。
4. **检索与上下文组装** 决定过滤、排序、截断和呈现。它应先通过身份与类型授权，再处理相关性、时间和置信度；检索分数不是记录本身的可信度。
5. **范围与类型不同。** namespace/scope 表示属于哪个用户、项目或 Agent；`mk.type.*` 是授权类别；`sourceKind` 是来源声明。三者不能互相代替，也不能让 LLM 推断值提升权限。

## 对当前 MemoryKit 的判断

当前 MemoryKit 已具备长期记录载荷、固定用户空间、按类型读写授权、加密信封和服务端写入时间。它尚无通用的会话提升接口、跨项目/Agent 的 namespace 模型、语义检索、更新/更正生命周期或跨框架适配器。独立 Vault 只能按授权类型列举元数据，服务端无法从密文计算语义相关性；若要加入 CrewAI/LangGraph 式搜索，必须明确选择**获准客户端本地检索**、**受用户控制的索引服务**或其他可审计的索引方案，并评估索引泄露的信息。不能在不改信任边界的情况下承诺密文端语义搜索。

## 推荐的演进边界

- **保持 `memorykit/2` 不变。** 它是单条长期记录的明文载荷，不承担 Session、Checkpointer、向量分数或授权列表。
- **另定义可移植的服务包络。** 显式携带记录 ID、owner/scope、授权类型、服务创建时间、认证的写入方、版本及密文载荷；明确哪些路由字段可见、哪些字段加密。它是导入导出的契约，不是给 v2 直接加字段。
- **定义小型长期记忆接口。** `remember`、`list/get`、`query`、`correct/forget` 及授权检查的语义，并把来源引用与服务写入身份分开。`validUntil` 的检索效果和更正历史必须在这里定义。
- **先做两个适配器验证设计。** AutoGen `Memory` 和 LangGraph Store 覆盖“上下文注入”与“namespace/key 存储”两种架构；随后再试 Google ADK `MemoryService` 的 session 提升。用同一批合成用例检查跨 Agent 授权、撤销后召回、时间过期和迁移后的信息损失。

这使 MemoryKit 在框架生态里承担**用户控制的长期记忆层**，与框架自己的短期会话层互补。正式扩大 schema 前，应先通过适配器暴露真实的互操作缺口。
