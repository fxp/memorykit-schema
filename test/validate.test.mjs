import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateRecord } from '../lib/validate.mjs';

const example = JSON.parse(readFileSync(new URL('../examples/travel-preference.json', import.meta.url)));
const copy = () => structuredClone(example);

test('published example conforms', () => {
  assert.deepEqual(validateRecord(example), []);
});

test('requires known provenance and rejects unknown fields', () => {
  const record = copy();
  record.annotations.provenance.sourceKind = 'unverified_kind';
  assert.match(validateRecord(record).join(' '), /allowed values/);
  record.annotations.provenance.sourceKind = 'user_statement';
  record.extra = true;
  assert.match(validateRecord(record).join(' '), /additional properties/);
});

test('enforces UTF-8 byte limit and explicit timezone', () => {
  const record = copy();
  record.content = '中'.repeat(21846);
  assert.match(validateRecord(record).join(' '), /65536 UTF-8 bytes/);
  record.content = 'okay';
  record.annotations.temporal.observedAt = '2026-12-08T10:00:00';
  assert.notDeepEqual(validateRecord(record), []);
});

test('validity is an interval, not an ordering of timestamp strings', () => {
  const record = copy();
  record.annotations.temporal.validFrom = '2026-12-08T10:00:00+08:00';
  record.annotations.temporal.validUntil = '2026-12-08T02:00:00Z';
  assert.match(validateRecord(record).join(' '), /must be later/);
});

test('enforces annotation byte limit independently of JSON Schema', () => {
  const record = copy();
  record.annotations.provenance.sourceRef = 'x'.repeat(1024);
  record.annotations.evidence = Array.from({ length: 8 }, () => ({ ref: '中'.repeat(900) }));
  assert.match(validateRecord(record).join(' '), /4096 UTF-8 bytes/);
});
