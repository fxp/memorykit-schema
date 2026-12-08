# Contributing to MemoryKit Record Schema

Open an issue or pull request with a concrete interoperability problem, a sample record and links to primary sources. Separate evidence that a *dimension* is useful from evidence that a particular field name has broad adoption.

For a schema change:

1. Explain its behavior for existing `memorykit/2` records and for clients that reject unknown fields.
2. Update the machine-readable schema, [field specification](spec/record-v2.md), examples and conformance tests together.
3. Run `npm ci && npm test`.
4. Compare with the [MemoryKit reference implementation](https://github.com/fxp/mobile-cloud-e2e-memory). A new version must have an explicit migration and runtime adoption plan before the reference implementation changes its published `/v1/mk/schema` response.

The published `memorykit/2` contract rejects unknown fields. Incompatible changes require a new version; do not silently extend or reinterpret v2. The repository is a specification proposal and does not imply review by a formal standards body.
