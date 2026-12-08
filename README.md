# MemoryKit Record Schema

MemoryKit 的可移植记忆记录格式。这个仓库从 [MemoryKit 参考实现](https://github.com/fxp/mobile-cloud-e2e-memory) 独立出来，集中维护 `memorykit/2` 的字段契约、研究依据、样例和一致性校验。

## 是什么

一条记录包含正文 `content` 和随正文保存的 `annotations`：来源、证据引用、观察时间、有效期与可选置信度。机器可读的 [JSON Schema](schemas/memorykit-2.schema.json) 与 [字段规范](spec/record-v2.md) 一起定义当前版本。该格式是 **MemoryKit 提案**，并非已获行业组织采纳的标准。

## 状态

- 版本：`memorykit/2`，与 MemoryKit 已上线的明文记录格式兼容。
- 规范状态：公开征求反馈；字段变更需先讨论兼容性并更新样例与验证。
- 来源快照：[参考实现 `dfb1673`](https://github.com/fxp/mobile-cloud-e2e-memory/tree/dfb1673340389b5efa1761773db40398bfd10f66)。本仓库的 JSON Schema 保留已发布的 `$id`，避免为拆仓改变线上身份。

## 入口

- [记录格式与语义](spec/record-v2.md)
- [研究与设计取舍](research/landscape.md)
- [标准符合性与创新性核查](research/standards-and-novelty-audit-2026-12-08.md)
- [主流 Agent 框架 Memory 架构对照](research/framework-memory-architectures-2026-12-08.md)
- [Interoperable Context 公开信与 MemoryKit 对照](research/interoperable-context-2026-12-08.md)
- [有效记录样例](examples/travel-preference.json)
- [参考验证器](lib/validate.mjs)

## 怎么跑

需要 Node.js 20 或更新版本：

```sh
npm ci
npm test
node lib/validate.mjs examples/travel-preference.json
```

其他语言可以直接使用 JSON Schema Draft 2020-12。还须按[规范的语义约束](spec/record-v2.md#验证)检查 UTF-8 字节数、时间先后顺序；单靠 JSON Schema 的 `format` 注解并不足以保证日期合法。

## 数据在哪

仓库仅含合成样例，不保存用户记忆。参考实现会在加密前验证记录；加密和存储由产品实现负责。发布中的 schema 也可从 MemoryKit 服务的 `GET /v1/mk/schema` 获取。

## 边界与不做的事

本仓库定义**解密后的单条记录**。记忆类型目录、按 Agent 的读写授权、密文信封、服务端 `createdAt` 与生命周期 API 均由实现分别定义。来源声明和置信度是写入方提供的标注，不构成事实核验或访问授权。详见[兼容与集成](spec/record-v2.md#集成边界)。代码与文档采用 [MIT 许可证](LICENSE)。
