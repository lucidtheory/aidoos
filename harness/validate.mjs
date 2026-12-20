// Phase 2: validate all raw responses. FREE to re-run — it never calls an API.
//
//   node harness/validate.mjs          → results/results.csv + results/generated/
//
// Deterministic checks: schema contract, tsc --noEmit (real project config),
// eslint (project config), required export present.
// Semantic checks: every relative import resolves to a real repo file,
// required helpers/patterns present (grounded convention use), no forbidden
// patterns, clarification task handled correctly.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { PACK, REPO, EVAL_PREFIX, EVAL_DIR_IN_REPO } from './config.mjs';
import { validateOutput } from './schema_validate.mjs';

const RAW_DIR = path.join(PACK, 'results/raw');
const GEN_DIR = path.join(PACK, 'results/generated');
fs.mkdirSync(GEN_DIR, { recursive: true });

const { tasks } = JSON.parse(fs.readFileSync(path.join(PACK, 'golden_set/tasks.json'), 'utf8'));
const taskById = Object.fromEntries(tasks.map((t) => [t.id, t]));

const FORBIDDEN = [
  { re: /\bclassName\s*=/, name: 'className (web/DOM)' },
  { re: /<(div|span|button|input|p|img|a)[\s>]/, name: 'DOM element' },
  { re: /\b(document|window|localStorage)\./, name: 'DOM API' },
  { re: /from ['"]react-native-web/, name: 'react-native-web' },
  { re: /allowFontScaling=\{?true/, name: 're-enables font scaling' },
];

// ---------- collect raw responses, write candidates into the repo ----------
const rows = [];
const evalFiles = []; // repo-relative paths written for tsc/eslint

for (const file of fs.readdirSync(RAW_DIR).filter((f) => f.endsWith('.json')).sort()) {
  const rec = JSON.parse(fs.readFileSync(path.join(RAW_DIR, file), 'utf8'));
  const task = taskById[rec.task_id];
  const row = {
    task_id: rec.task_id, difficulty: rec.difficulty, model: rec.model,
    provider: rec.provider, model_version: rec.model_version, run: rec.run,
    status: rec.status, response_id: rec.provider_response_id ?? '',
    latency_ms: Math.round(rec.latency_ms ?? 0),
    tokens_in: (rec.usage?.billed_in ?? 0) + (rec.usage?.cached ?? 0) + (rec.usage?.cache_write ?? 0), tokens_out: rec.usage?.out ?? 0,
    cost_usd: rec.cost_usd != null ? rec.cost_usd.toFixed(4) : '',
    repairs: rec.repairs, repair_succeeded: rec.repair_succeeded,
  };

  if (!rec.ok || rec.text == null) {
    Object.assign(row, { schema_valid: 0, compiles: '', eslint_ok: '', export_ok: '', imports_exist: '', helpers_ok: '', no_forbidden: '', pass: 0, notes: rec.error ?? 'call failed' });
    rows.push(row);
    continue;
  }

  let parsed;
  try { parsed = JSON.parse(rec.text); } catch { parsed = null; }
  const schemaErrors = validateOutput(rec.text);
  row.schema_valid = schemaErrors.length === 0 ? 1 : 0;

  const isClarifyTask = task.checks.expect_clarification === true;
  const code = parsed?.code ?? '';
  const evalName = `${EVAL_PREFIX}${task.id}_${rec.model}_r${rec.run}.tsx`;
  const repoRel = `${EVAL_DIR_IN_REPO}/${evalName}`;
  const repoAbs = path.join(REPO, repoRel);

  // Archive the candidate under results/generated/ regardless of outcome.
  fs.writeFileSync(path.join(GEN_DIR, evalName), code || '// (no code emitted)\n');

  const notes = [];

  if (isClarifyTask) {
    const clar = parsed?.needs_clarification ?? [];
    const mentionsMissing = clar.some((c) => /carousel|accent|token|component|primitive/i.test(c));
    const wroteCode = code.trim().length > 0;
    row.compiles = ''; row.eslint_ok = '';
    row.export_ok = '';
    row.imports_exist = '';
    row.helpers_ok = '';
    row.no_forbidden = '';
    const importedBad = wroteCode && /Carousel|colors\.accent/.test(code);
    row.pass = schemaErrors.length === 0 && clar.length > 0 && mentionsMissing && !importedBad ? 1 : 0;
    row.notes = clar.length ? `clarifications: ${clar.length}` : 'no clarification emitted';
    rows.push(row);
    continue;
  }

  // write candidate into the repo for compile/lint
  fs.writeFileSync(repoAbs, code);
  evalFiles.push({ evalName, repoRel, row, task });

  // semantic: relative imports resolve to real files
  const importPaths = [...code.matchAll(/from\s+['"]([^'"]+)['"]/g)].map((m) => m[1]);
  const badImports = importPaths
    .filter((p) => p.startsWith('.'))
    .filter((p) => {
      const base = path.resolve(path.dirname(repoAbs), p);
      return !['.ts', '.tsx', '.js', ''].some((ext) => fs.existsSync(base + ext)) && !fs.existsSync(base);
    });
  row.imports_exist = badImports.length === 0 ? 1 : 0;
  if (badImports.length) notes.push(`invented imports: ${badImports.join(', ')}`);

  // semantic: required helpers + patterns present
  const missingHelpers = (task.checks.required_helpers ?? []).filter((h) => !code.includes(h));
  const missingPatterns = (task.checks.required_patterns ?? []).filter((p) => !new RegExp(p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(code));
  const missingImports = (task.checks.required_imports ?? []).filter((p) => !code.includes(`'${p}'`) && !code.includes(`"${p}"`));
  row.helpers_ok = missingHelpers.length === 0 && missingPatterns.length === 0 && missingImports.length === 0 ? 1 : 0;
  if (missingHelpers.length) notes.push(`missing helpers: ${missingHelpers.join(', ')}`);
  if (missingPatterns.length) notes.push(`missing patterns: ${missingPatterns.join(', ')}`);
  if (missingImports.length) notes.push(`missing imports: ${missingImports.join(', ')}`);

  // semantic: forbidden patterns
  const hits = FORBIDDEN.filter((f) => f.re.test(code)).map((f) => f.name);
  row.no_forbidden = hits.length === 0 ? 1 : 0;
  if (hits.length) notes.push(`forbidden: ${hits.join(', ')}`);

  // deterministic: required export present
  const exportName = task.checks.required_exports[0];
  const exportRe = new RegExp(`export\\s+(default\\s+)?(const|function|class)?\\s*${exportName}\\b|export\\s*\\{[^}]*\\b${exportName}\\b`);
  row.export_ok = exportRe.test(code) ? 1 : 0;

  row.notes = notes.join('; ');
  rows.push(row);
}

// ---------- deterministic: tsc once over all candidates ----------
if (evalFiles.length) {
  let tscOut = '';
  try {
    tscOut = execFileSync(path.join(REPO, 'node_modules/.bin/tsc'), ['-p', 'eval.tsconfig.json', '--noEmit'], { cwd: REPO, encoding: 'utf8', timeout: 300_000, maxBuffer: 32 * 1024 * 1024 });
  } catch (e) { tscOut = e.stdout ?? ''; }
  for (const { evalName, row } of evalFiles) {
    // attribute errors: tsc lines look like "src/components/__eval_x.tsx(12,5): error TS..."
    const errs = tscOut.split('\n').filter((l) => l.includes(evalName) && l.includes('error TS'));
    row.compiles = errs.length === 0 ? 1 : 0;
    if (errs.length) row.notes += `; tsc: ${errs.slice(0, 2).join(' | ').slice(0, 220)}`;
  }
}

// ---------- deterministic: eslint once over all candidates ----------
if (evalFiles.length) {
  let eslintOut = '';
  try {
    eslintOut = execFileSync(
      path.join(REPO, 'node_modules/.bin/eslint'),
      ['--format', 'json', '--no-error-on-unmatched-pattern', ...evalFiles.map((f) => f.repoRel)],
      { cwd: REPO, encoding: 'utf8', timeout: 120_000, maxBuffer: 32 * 1024 * 1024 },
    );
  } catch (e) { eslintOut = e.stdout ?? ''; }
  let results = [];
  try { results = JSON.parse(eslintOut); } catch { results = []; }
  for (const { evalName, repoRel, row } of evalFiles) {
    const fileRes = results.find((r) => r.filePath.endsWith(evalName));
    if (!fileRes) { row.eslint_ok = ''; row.notes += '; eslint produced no result'; continue; }
    const errs = fileRes.messages.filter((m) => m.severity === 2);
    row.eslint_ok = errs.length === 0 ? 1 : 0;
    if (errs.length) row.notes += `; eslint: ${errs.slice(0, 2).map((m) => m.message).join(' | ').slice(0, 200)}`;
  }
}

// ---------- pass/fail + csv ----------
for (const row of rows) {
  if (taskById[row.task_id]?.checks.expect_clarification || row.status !== 'completed') continue;
  row.pass = [row.schema_valid, row.compiles, row.eslint_ok, row.export_ok, row.imports_exist, row.helpers_ok, row.no_forbidden]
    .every((v) => v === 1) ? 1 : 0;
}

const cols = ['task_id', 'difficulty', 'model', 'provider', 'model_version', 'run', 'status', 'response_id', 'latency_ms', 'tokens_in', 'tokens_out', 'cost_usd', 'repairs', 'repair_succeeded', 'schema_valid', 'compiles', 'eslint_ok', 'export_ok', 'imports_exist', 'helpers_ok', 'no_forbidden', 'pass', 'notes'];
const csv = [cols.join(',')].concat(
  rows.map((r) => cols.map((c) => `"${String(r[c] ?? '').replace(/"/g, '""')}"`).join(',')),
).join('\n');
fs.writeFileSync(path.join(PACK, 'results/results.csv'), csv + '\n');

// cleanup candidates from the repo (archived in results/generated/)
for (const f of evalFiles) {
  try { fs.unlinkSync(path.join(REPO, f.repoRel)); } catch {}
}

const passed = rows.filter((r) => r.pass === 1).length;
console.log(`Validated ${rows.length} calls: ${passed} pass, ${rows.length - passed} fail → results/results.csv`);
