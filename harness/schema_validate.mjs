// Lightweight output-contract validator, shared by the repair loop (run_eval)
// and the offline validation pass (validate.mjs). Returns a list of errors;
// empty list = contract-valid.

const ENUMS = {
  code_language: ['typescript', 'tsx', 'none'],
  confidence: ['low', 'medium', 'high'],
};
const REQUIRED = [
  'component_name', 'target_file', 'code', 'imports_used',
  'helpers_and_tokens_used', 'source_references', 'confidence',
  'needs_clarification', 'assumptions',
];

export function validateOutput(text) {
  const errors = [];
  let obj;
  try {
    obj = JSON.parse(text);
  } catch {
    return ['response is not valid JSON'];
  }
  if (typeof obj !== 'object' || obj === null || Array.isArray(obj)) {
    return ['top level is not an object'];
  }
  for (const key of REQUIRED) {
    if (!(key in obj)) errors.push(`missing required field: ${key}`);
  }
  for (const [field, allowed] of Object.entries(ENUMS)) {
    if (field in obj && !allowed.includes(obj[field])) {
      errors.push(`${field} must be one of ${allowed.join('|')}, got ${JSON.stringify(obj[field])}`);
    }
  }
  for (const f of ['component_name', 'target_file', 'code']) {
    if (f in obj && typeof obj[f] !== 'string') errors.push(`${f} must be a string`);
  }
  for (const f of ['imports_used', 'helpers_and_tokens_used', 'needs_clarification', 'assumptions']) {
    if (f in obj && (!Array.isArray(obj[f]) || !obj[f].every((x) => typeof x === 'string'))) {
      errors.push(`${f} must be an array of strings`);
    }
  }
  if ('source_references' in obj) {
    if (!Array.isArray(obj.source_references)) {
      errors.push('source_references must be an array');
    } else {
      obj.source_references.forEach((r, i) => {
        if (typeof r?.claim !== 'string' || typeof r?.source !== 'string') {
          errors.push(`source_references[${i}] needs string claim + source`);
        }
      });
    }
  }
  return errors;
}
