import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schemaPath = new URL('../schemas/memorykit-2.schema.json', import.meta.url);
const schema = JSON.parse(readFileSync(schemaPath, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const checkStructure = ajv.compile(schema);
const timestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;

export function validateRecord(record) {
  const issues = [];
  if (!checkStructure(record)) {
    issues.push(...checkStructure.errors.map(error => `${error.instancePath || '/'} ${error.message}`));
    return issues;
  }

  if (Buffer.byteLength(record.content, 'utf8') > 65536)
    issues.push('/content exceeds 65536 UTF-8 bytes');
  if (Buffer.byteLength(JSON.stringify(record.annotations), 'utf8') > 4096)
    issues.push('/annotations exceeds 4096 UTF-8 bytes');

  const temporal = record.annotations.temporal;
  if (temporal) {
    for (const [field, value] of Object.entries(temporal)) {
      if (!timestamp.test(value) || !Number.isFinite(Date.parse(value)))
        issues.push(`/annotations/temporal/${field} requires an explicit RFC 3339 offset`);
    }
    if (temporal.validFrom && temporal.validUntil &&
        Date.parse(temporal.validUntil) <= Date.parse(temporal.validFrom))
      issues.push('/annotations/temporal/validUntil must be later than validFrom');
  }
  return issues;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error('Usage: node lib/validate.mjs <record.json> [...]');
    process.exitCode = 2;
  }
  for (const file of files) {
    try {
      const record = JSON.parse(readFileSync(file, 'utf8'));
      const issues = validateRecord(record);
      if (issues.length) {
        console.error(`${file}: invalid\n${issues.map(issue => `  - ${issue}`).join('\n')}`);
        process.exitCode = 1;
      } else {
        console.log(`${file}: valid`);
      }
    } catch (error) {
      console.error(`${file}: ${error.message}`);
      process.exitCode = 1;
    }
  }
}
