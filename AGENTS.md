# Repository instructions

This repository defines the `memorykit/2` plaintext record proposal. Read `README.md` and `spec/record-v2.md` before changing it.

- Keep record fields separate from service assertions such as identity, authorization, owner, and timestamps.
- Treat Interoperable Context as a [published direction](research/interoperable-context-2026-12-08.md), not an existing memory record specification.
- Do not add instructions, skills, plugins, or whole conversation histories as new `memorykit/2` fields.
- Changing the published v2 contract requires a new version and a migration plan; update schema, specification, examples, and tests together.
- Run `npm test` after changes to schema or validator behavior. Use synthetic examples only; never commit user memories or credentials.
