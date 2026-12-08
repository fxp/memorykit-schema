# `memorykit/2` 标准符合性与创新性核查

核查日期：2026-12-08。对象是本仓库的 [记录 schema](../schemas/memorykit-2.schema.json)、[字段规范](../spec/record-v2.md)及 [MemoryKit 参考实现](https://github.com/fxp/mobile-cloud-e2e-memory/tree/dfb1673340389b5efa1761773db40398bfd10f66)。结论限定在公开规范、所列产品文档和当前代码；不是穷尽的现有技术或专利检索。

## 结论

`memorykit/2` 是**使用行业通用技术构建的 MemoryKit 记录提案**，不是已获行业组织采纳、也不是与其他记忆系统直接互读的标准。它的 JSON Schema Draft 2020-12 可以被通用验证器解析；带偏移的时间戳遵循 RFC 3339 的常用形式。来源、证据、有效期、置信度是多个方案都关注的维度，但字段名和枚举值没有跨厂商共识。创新性主要可能体现在**产品层的组合和执行**（加密正文与标注、用户按类型授权、服务断言与写入方声明分离），而非这些字段各自的新颖性；目前缺少跨产品适配与对照实验来证明独特优势。

## 与正式规范的关系

| 参照 | 当前状况 | 判断 |
| --- | --- | --- |
| [JSON Schema Draft 2020-12](https://json-schema.org/draft/2020-12) | `$schema`、结构约束可用；`format: date-time` 默认是注解，`x-maxBytes` 是自定义关键字；时间先后和标注总字节数由应用校验。 | **语法采用该规范，单靠 schema 无法完整判定有效记录。** [验证词汇规范](https://json-schema.org/draft/2020-12/json-schema-validation)说明 `format` 的默认行为。 |
| [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) | 规范要求显式时区；参考实现使用正则和 `Date.parse` 校验。 | **对齐常用时间表示**；未建立涵盖所有 RFC 3339 边界值的符合性测试。 |
| [W3C PROV-O](https://www.w3.org/TR/prov-o/) | 有来源种类和证据指针，但没有 PROV 的 Entity、Activity、Agent 及其归属、派生关系的映射。 | **概念一致，不能宣称 PROV-O 兼容或符合。** |
| [W3C OWL-Time](https://www.w3.org/TR/owl-time/) | 区分观察时间与事实有效区间，但使用自己的 JSON 字段。 | **借鉴时间维度，未实现 OWL-Time 本体。** |
| [MCP](https://modelcontextprotocol.io/specification/2026-07-28) / [A2A](https://a2a-protocol.org/latest/specification/) | 前者标准化工具和上下文接入，后者标准化 Agent 任务与消息；已审阅的核心规范没有统一的持久记忆记录结构。 | **可作为接入通道，不能把其支持等同于记忆 schema 互操作。** |
| [Interoperable Context 公开信](https://interoperable-context.org/letter) | OpenAI、Notion、Microsoft、NVIDIA 于 2026-12-07 倡议跨 Agent 复用用户选择的上下文，并点名 MCP、AGENTS.md、Agent Skills、Agent Plugins；明确允许记忆等内部状态留在原平台。详见[逐项对照](interoperable-context-2026-12-08.md)。 | **方向相容，尚无可供 `memorykit/2` 判定符合性的记忆格式规范。** 需要另行验证导出、授权和接入。 |

## 与现有方案的对照

| 方案 | 已公开的相关能力 | 对创新性的影响 |
| --- | --- | --- |
| [Graphiti](https://github.com/getzep/graphiti) | 来源 episode、事实有效窗口、历史查询和失效。 | 来源与双时间维度并非新概念；MemoryKit 当前缺少对应生命周期行为。 |
| [Mem0](https://github.com/mem0ai/mem0/blob/main/skills/mem0/references/api-reference.md) | 记录 ID、用户/Agent/运行范围、元数据、创建/更新时间、过期和更新/删除 API。 | 作用域、元数据、过期并非独有；它的过期具有查询行为，而 MemoryKit 的 `validUntil` 只是标注。 |
| [Letta](https://docs.letta.com/v1-sdk/memory/memory-blocks) | 可在多个 Agent 间共享的记忆块。 | 跨 Agent 共享本身并非新颖点。 |
| [agent-memory-spec](https://github.com/howlowck/agent-memory-spec) | 提案包含来源、证据、置信度、治理、修订和可见性。 | 相同标注维度已有公开提案；其被采纳程度不能从自称“standard”推断。 |
| [OpenRecall](https://github.com/Twigpine/openrecall) | 客户端加密、服务端只存密文的 Agent 记忆。 | 端到端加密本身也不是独有能力。 |
| [Apple HealthKit](https://developer.apple.com/documentation/HealthKit/authorizing-access-to-health-data) | 按数据类型分别授权读取和分享。 | MemoryKit 的按类型读写授权是有价值的跨领域应用，不是权限模型的首次提出。 |

因此，**字段级新颖性低；系统组合有差异化潜力，尚未证实独占创新**。如果需要法律意义的“新颖性”结论，应另做有检索范围、权利要求和时间界限的专利现有技术检索。

## 当前影响互操作的缺口

1. **规范与写入端接受集合不同（优先修复）。** `sourceRef: "   "` 和由 600 个 emoji 构成的 `sourceRef` 通过本仓库验证器，参考实现的 `normalizeAnnotations()` 都报 `MK_INVALID_ANNOTATIONS`。前者来自规范的 `minLength: 1` 未排除空白；后者来自 JSON Schema 的字符长度与 JavaScript `.length` 的 UTF-16 码元计数不同。`ref`、`span` 同样受影响。
2. **公开寻址不足。** `$id` 是 `https://memorykit.xiaopingfeng.com/v1/mk/schema`；未登录请求实测返回 HTTP 401。JSON Schema 不要求 `$id` 必须可公开取回，但这阻碍独立客户端按 URI 获取规范。仓库中的静态文件可用，宜提供稳定、公开、版本化的规范 URL。
3. **单条记录不自包含。** `id`、owner/scope、`mk.type.*`、写入方和服务 `createdAt` 都在服务元数据中。加密载荷自身可移植，跨系统导出却需要另定义携带这些字段的 manifest；否则无法重建授权类别和记录归属。
4. **来源与证据不可验证。** `sourceKind`、`sourceRef`、`confidence` 都由写入方提供；`evidence.ref` 没有统一的解析、绑定或完整性规则。不能把它们当成认证过的 PROV 关系或事实可信度。
5. **有效期没有检索语义。** `validUntil` 不会自动隐藏、删除或取代记录，也没有 `supersedes`、冲突处理、历史查询契约。这限制了与已有时间型记忆系统的映射。

## 建议顺序

1. 先统一 schema、独立验证器和线上写入端的接受集合，并加入跨语言边界样例。对已发布 v2 的收紧或放宽要评估兼容性，必要时发布新版本。
2. 发布可公开获取的版本化 schema URI；定义带 ID、owner/scope、类型、服务时间和密文载荷的导出 manifest，使“可移植”可实际测试。
3. 定义证据解析和失效/更正的最小行为，明确谁有权断言、撤销和复核；不要仅增加字段名。
4. 选 Graphiti、Mem0、LangGraph 中至少两个做双向适配，测量信息丢失、授权保持、历史查询和撤销效果，再提出行业共识或差异化主张。
