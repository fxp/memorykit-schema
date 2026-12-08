# MemoryKit record `memorykit/2`

Status: MemoryKit proposal, 2026-12-08. The [JSON Schema](../schemas/memorykit-2.schema.json) is the structural contract. The semantic rules below match the deployed MemoryKit writer. This document uses MUST, SHOULD and MAY as normative terms within this proposal.

## Record

```json
{
  "schema": "memorykit/2",
  "content": "用户下次出差优先高铁",
  "annotations": {
    "provenance": { "sourceKind": "user_statement", "sourceRef": "conversation:42" },
    "temporal": {
      "observedAt": "2026-12-08T10:00:00+08:00",
      "validFrom": "2026-12-08T10:00:00+08:00"
    },
    "evidence": [{ "ref": "conversation:42", "span": "turn:7" }]
  }
}
```

The top-level object MUST contain exactly `schema`, `content` and `annotations`. `schema` MUST equal `memorykit/2`. `content` MUST be a nonempty string, at most 65,536 bytes when encoded as UTF-8. `annotations` MUST contain `provenance`; a writer with no supplied annotations normalizes it to `{ "provenance": { "sourceKind": "agent_entry" } }` before storing. The JSON serialization of `annotations` MUST be at most 4,096 UTF-8 bytes. Unknown fields are rejected.

## Annotations

| Field | Requirement | Meaning |
| --- | --- | --- |
| `provenance.sourceKind` | Required enum | `agent_entry`, `user_statement`, `tool_result`, `document`, `agent_inference`, `import`. Describes the writer's claimed source. |
| `provenance.sourceRef` | Optional, nonblank string, ≤1,024 characters | Opaque pointer to the claimed source. |
| `temporal.observedAt` | Optional date-time | When the source material was observed. |
| `temporal.validFrom` | Optional date-time | Start of the claim's validity in the world, inclusive. |
| `temporal.validUntil` | Optional date-time | End of the claim's validity in the world, exclusive. |
| `confidence` | Optional number in `[0,1]` | Writer supplied confidence. Absence means unknown, not `1`. |
| `evidence` | Optional array, at most 8 entries | Evidence pointers. Each entry has required nonblank `ref` (≤1,024 characters) and optional nonblank `span` (≤256 characters). |

Every date-time MUST be an RFC 3339 timestamp with an explicit `Z` or numeric UTC offset. If both validity endpoints are present, `validUntil` MUST represent a later instant than `validFrom`. References are opaque identifiers, not a standardized URL scheme; they SHOULD resolve only inside the appropriate authorization context and MUST NOT contain authentication secrets. Source claims and evidence pointers are not independently verified by this format.

## 验证

Validate against JSON Schema Draft 2020-12, then enforce the semantic rules above. In particular, `format: date-time` is annotation by default in JSON Schema 2020-12; enable a format assertion or perform application-level validation. `x-maxBytes` in the schema documents the content limit but is a custom keyword, so ordinary JSON Schema validators do not enforce it. Cross-field ordering and the annotation byte limit also require application checks. The [reference validator](../lib/validate.mjs) demonstrates these checks.

## 集成边界

The record is the **plaintext payload before encryption**. The reference implementation encrypts `content` and `annotations` together. It keeps routing metadata such as memory type, writer Agent ID, creation time and tags outside the encrypted record. Those fields are service assertions and are not interchangeable with writer-supplied `provenance` or `temporal` fields.

MemoryKit's `mk.type.*` catalog is a separate authorization dimension. A type grant controls read/write access; provenance, confidence and validity do not grant permission. The record schema does not define encryption, identity, deletion, supersession, historical queries or automatic expiry. A `validUntil` annotation therefore does not automatically hide or delete a record.

The reference implementation can read legacy `memorykit/v1` content-only records. Such records do not acquire invented provenance or confidence during migration. Changing this v2 format requires a new schema version and a defined migration path; a new repository does not change the deployed format or its `$id`.
