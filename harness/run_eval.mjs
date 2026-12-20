// Phase 1: run the eval. For each task × model × run, call the provider and
// write the RAW response to results/raw/. Resumable: completed raws are never
// re-fired (paid calls are recovered, not repeated — see project AGENTS.md).
//
//   node harness/run_eval.mjs [--only model[,model...]] [--task taskid]

import fs from 'node:fs';
import path from 'node:path';
import { PACK, MODELS, RUNS, CONCURRENCY } from './config.mjs';
import { buildMessages, PROMPT_VERSION } from './prompt_build.mjs';
import { PROVIDERS } from './providers.mjs';
import { validateOutput } from './schema_validate.mjs';

const RAW_DIR = path.join(PACK, 'results/raw');
fs.mkdirSync(RAW_DIR, { recursive: true });

const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const onlyTask = args.includes('--task') ? args[args.indexOf('--task') + 1].split(',') : null;

const { tasks } = JSON.parse(fs.readFileSync(path.join(PACK, 'golden_set/tasks.json'), 'utf8'));
const schema = JSON.parse(fs.readFileSync(path.join(PACK, 'schema/output_schema.json'), 'utf8'));
const models = MODELS.filter((m) => !only || only.includes(m.label));

const rawPath = (taskId, label, run) =>
  path.join(RAW_DIR, `${taskId}__${label}__r${run}.json`);

const MAX_REPAIRS = 2;

async function runOne(task, modelCfg, run) {
  const outPath = rawPath(task.id, modelCfg.label, run);
  if (fs.existsSync(outPath)) {
    const existing = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    if (existing.status === 'completed') return 'skip';
    // An in_progress stub from a crashed run: for OpenAI we could poll the id;
    // for others the call is already lost. Either way, do NOT re-fire here —
    // surface it and let a human decide.
    if (existing.status === 'in_progress') return 'stale';
  }

  const call = PROVIDERS[modelCfg.provider];
  const { system, user } = buildMessages(task);
  const t0 = Date.now();

  let result = await call(modelCfg, system, user, schema, outPath);
  let repairs = 0;
  let repairSucceeded = false;
  let finalText = result.text ?? '';

  // Bounded validation+repair loop: schema-invalid output gets its own errors
  // sent back once, then once more, then we stop and record the failure.
  if (result.ok) {
    let errors = validateOutput(finalText);
    while (errors.length > 0 && repairs < MAX_REPAIRS) {
      repairs += 1;
      const repairUser = `${user}\n\n<REPAIR>\nYour previous output failed contract validation:\n${errors.map((e) => `- ${e}`).join('\n')}\nReturn corrected JSON only.\nPrevious output:\n${finalText.slice(0, 8000)}\n</REPAIR>`;
      const rep = await call(modelCfg, system, repairUser, schema, outPath);
      if (!rep.ok) break;
      // fold repair usage/latency into the call record
      result.latency_ms += rep.latency_ms;
      result.usage = {
        billed_in: result.usage.billed_in + rep.usage.billed_in,
        out: result.usage.out + rep.usage.out,
        cached: result.usage.cached + rep.usage.cached,
        cache_write: result.usage.cache_write + rep.usage.cache_write,
      };
      finalText = rep.text;
      errors = validateOutput(finalText);
    }
    repairSucceeded = repairs > 0 && errors.length === 0;
  }

  const record = {
    task_id: task.id,
    difficulty: task.difficulty,
    model: modelCfg.label,
    provider: modelCfg.provider,
    model_version: modelCfg.model,
    prompt_version: PROMPT_VERSION,
    run,
    status: result.status,
    ok: result.ok,
    latency_ms: result.latency_ms,
    usage: result.usage ?? null,
    cost_usd: result.usage
      ? (result.usage.billed_in * modelCfg.priceIn +
          result.usage.cached * (modelCfg.priceCachedIn ?? modelCfg.priceIn) +
          result.usage.cache_write * (modelCfg.priceCacheWrite ?? modelCfg.priceIn * 1.25) +
          result.usage.out * modelCfg.priceOut) / 1e6
      : null,
    provider_response_id: result.provider_response_id ?? null,
    repairs,
    repair_succeeded: repairSucceeded,
    schema_errors: result.ok ? validateOutput(finalText) : null,
    error: result.error ?? null,
    text: result.ok ? finalText : null,
    wall_time_ms: Date.now() - t0,
  };
  fs.writeFileSync(outPath, JSON.stringify(record, null, 2));
  return record.ok ? 'done' : 'failed';
}

const queue = [];
for (const task of tasks) {
  if (onlyTask && !onlyTask.includes(task.id)) continue;
  for (const m of models) {
    for (let r = 1; r <= RUNS; r++) queue.push([task, m, r]);
  }
}

console.log(`Eval queue: ${queue.length} calls (${models.map((m) => m.label).join(', ')})`);
let done = 0, failed = 0, skipped = 0;

async function worker() {
  while (queue.length) {
    const [task, m, r] = queue.shift();
    const tag = `${task.id} / ${m.label} / run ${r}`;
    try {
      const outcome = await runOne(task, m, r);
      if (outcome === 'done') { done++; console.log(`ok   ${tag}`); }
      else if (outcome === 'skip') { skipped++; }
      else { failed++; console.log(`FAIL ${tag} (${outcome})`); }
    } catch (e) {
      failed++;
      console.log(`ERR  ${tag}: ${String(e.message ?? e).slice(0, 200)}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`Finished: ${done} completed, ${skipped} skipped, ${failed} failed`);
