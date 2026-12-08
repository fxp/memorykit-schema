# Why these annotations

Reviewed 2026-12-08. The findings identify recurring *dimensions* across standards and implementations. They do not establish `memorykit/2` field names as an industry consensus.

| Dimension | Primary evidence | Decision in `memorykit/2` |
| --- | --- | --- |
| Provenance and evidence | [W3C PROV-O](https://www.w3.org/TR/prov-o/) models entities, activities, agents and derivation for interchanging provenance. [Graphiti](https://github.com/getzep/graphiti) traces derived facts to source episodes. | Require a source kind and allow opaque source/evidence pointers. Keep the authenticated writer identity as a separate service assertion. |
| Time of observation versus validity | [Graphiti](https://github.com/getzep/graphiti) models validity windows and preserves temporal history. [OWL-Time](https://www.w3.org/TR/owl-time/) distinguishes temporal instants and intervals. [RFC 3339](https://datatracker.ietf.org/doc/html/rfc3339) provides interoperable timestamps. | Provide `observedAt`, `validFrom`, `validUntil`. Ingestion `createdAt` remains service metadata. |
| Portable validation | [JSON Schema 2020-12](https://json-schema.org/draft/2020-12) is a broadly usable JSON contract. Its [validation vocabulary](https://json-schema.org/draft/2020-12/json-schema-validation) makes `format` annotation by default. | Publish one JSON Schema plus explicit semantic checks for byte limits and time ordering. |
| User-controlled sharing | [Apple HealthKit authorization](https://developer.apple.com/documentation/HealthKit/authorizing-access-to-health-data) separates read and share permission by data type. This is an access-control precedent, not a memory record schema. | Keep type grants outside the record and never use source/confidence as permission. |
| Emerging memory proposals | The independent [agent-memory-spec](https://github.com/howlowck/agent-memory-spec) includes provenance, evidence and confidence, while also defining its own taxonomy and lifecycle. | Document overlap, but do not claim this proposal or its enums have cross-vendor adoption. |

## Deliberate omissions

- No universal fact, opinion, episode or task taxonomy: current proposals and systems use different categories, and MemoryKit's `mk.type.*` values are authorization categories.
- No `supersedes`, contradiction or status field: the current product has no mutation, historical retrieval or conflict resolution contract that could give those fields reliable behavior.
- No implied trust score: optional `confidence` is writer supplied; evidence references remain inspectable claims, not verified proof.
- No transport or cryptography mandate: clients can validate the same plaintext record while using different envelopes and authorization systems.

The likely shared ground is provenance, time, evidence and explicit uncertainty. The exact encoding remains an open MemoryKit proposal; interoperability should be tested against concrete adapters before stronger consensus claims are made.
