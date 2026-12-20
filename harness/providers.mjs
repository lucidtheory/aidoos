// Provider adapters. Each returns a normalized result:
//   { ok, status, text, usage:{in,out,cached}, latency_ms, provider_response_id, error }
// Never auto-retry inside an adapter — paid calls are recovered, not re-fired
// (see project AGENTS.md). Timeouts mark the call failed; run_eval logs it.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { PACK, CALL_TIMEOUT_MS } from './config.mjs';

const KEYS = '/Users/esdras/Desktop/Projects/.keys';
const openaiKey = () => fs.readFileSync(path.join(KEYS, 'openai'), 'utf8').trim();
const geminiKey = () => fs.readFileSync(path.join(KEYS, 'geminiapikey'), 'utf8').trim();

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- OpenAI: Responses API, background mode ----------
// background:true returns a response id in ~2s; we persist it BEFORE generation
// completes so a stuck call is recovered (GET) or cancelled, never re-fired.
export async function callOpenAI(modelCfg, system, user, schema, stubPath) {
  const key = openaiKey();
  const t0 = Date.now();
  const body = {
    model: modelCfg.model,
    background: true,
    input: [
      { role: 'developer', content: [{ type: 'input_text', text: system }] },
      { role: 'user', content: [{ type: 'input_text', text: user }] },
    ],
    text: {
      format: {
        type: 'json_schema',
        name: 'component_output',
        strict: true,
        schema,
      },
    },
    max_output_tokens: 16384,
    ...(modelCfg.reasoningEffort
      ? { reasoning: { effort: modelCfg.reasoningEffort } }
      : {}),
  };

  const res = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    return { ok: false, status: 'failed', latency_ms: Date.now() - t0, error: `openai POST ${res.status}: ${(await res.text()).slice(0, 300)}` };
  }
  const created = await res.json();
  // Persist the id immediately — this file is the recovery hook.
  fs.writeFileSync(stubPath, JSON.stringify({ status: 'in_progress', response_id: created.id, model: modelCfg.label, started_at: new Date().toISOString() }, null, 2));

  const deadline = Date.now() + CALL_TIMEOUT_MS;
  let last;
  while (Date.now() < deadline) {
    await sleep(4000);
    const poll = await fetch(`https://api.openai.com/v1/responses/${created.id}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(30_000),
    });
    last = await poll.json();
    if (['completed', 'failed', 'cancelled', 'incomplete'].includes(last.status)) break;
  }
  const latency = Date.now() - t0;
  if (!last || last.status !== 'completed') {
    return { ok: false, status: last?.status ?? 'timeout', latency_ms: latency, provider_response_id: created.id, error: `status=${last?.status}` };
  }
  const msg = last.output?.find((o) => o.type === 'message');
  const text = msg?.content?.find((c) => c.type === 'output_text')?.text ?? '';
  return {
    ok: true, status: 'completed', text, latency_ms: latency,
    provider_response_id: created.id,
    usage: {
      // normalized: billed_in = non-cached input tokens; cached billed at cache rate
      billed_in: (last.usage?.input_tokens ?? 0) - (last.usage?.input_tokens_details?.cached_tokens ?? 0),
      out: last.usage?.output_tokens ?? 0,
      cached: last.usage?.input_tokens_details?.cached_tokens ?? 0,
      cache_write: 0,
    },
  };
}

// ---------- Anthropic via `ant` CLI (browser sign-in credentials) ----------
// execFile passes args without a shell — large prompts are safe.
export async function callAnthropic(modelCfg, system, user, schema, _stubPath) {
  const t0 = Date.now();
  try {
    const stdout = execFileSync(
      'ant',
      [
        'messages', 'create',
        '--model', modelCfg.model,
        '--max-tokens', '16384',
        '--system', JSON.stringify(system), // CLI parses flag values as YAML; JSON is a YAML subset
        '--message', JSON.stringify({ role: 'user', content: user }),
        '--output-config', JSON.stringify({ format: { type: 'json_schema', schema }, ...(modelCfg.effort ? { effort: modelCfg.effort } : {}) }),
        '--cache-control', JSON.stringify({ type: 'ephemeral' }),
      ],
      { timeout: CALL_TIMEOUT_MS, maxBuffer: 32 * 1024 * 1024, encoding: 'utf8' },
    );
    const parsed = JSON.parse(stdout);
    const text = (parsed.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('');
    return {
      ok: true, status: 'completed', text, latency_ms: Date.now() - t0,
      provider_response_id: parsed.id ?? null,
      usage: {
        // anthropic input_tokens already excludes cached reads
        billed_in: parsed.usage?.input_tokens ?? 0,
        out: parsed.usage?.output_tokens ?? 0,
        cached: parsed.usage?.cache_read_input_tokens ?? 0,
        cache_write: parsed.usage?.cache_creation_input_tokens ?? 0,
      },
    };
  } catch (e) {
    return { ok: false, status: 'failed', latency_ms: Date.now() - t0, error: `ant CLI: ${String(e.message ?? e).slice(0, 300)}` };
  }
}

// ---------- Gemini: generateContent with responseSchema ----------
function geminiSchema(node) {
  // Gemini accepts an OpenAPI-3-subset schema: strip unsupported keys.
  if (Array.isArray(node)) return node.map(geminiSchema);
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (['$schema', 'additionalProperties', '$id', 'title'].includes(k)) continue;
      out[k] = geminiSchema(v);
    }
    return out;
  }
  return node;
}

export async function callGemini(modelCfg, system, user, schema, _stubPath) {
  const t0 = Date.now();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelCfg.model}:generateContent?key=${geminiKey()}`;
  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ text: user }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: geminiSchema(schema),
      temperature: 0.2,
      maxOutputTokens: 16384,
    },
  };
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    });
    const latency = Date.now() - t0;
    if (!res.ok) return { ok: false, status: 'failed', latency_ms: latency, error: `gemini ${res.status}: ${(await res.text()).slice(0, 300)}` };
    const data = await res.json();
    const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('');
    return {
      ok: true, status: 'completed', text, latency_ms: latency,
      provider_response_id: data.responseId ?? null,
      usage: {
        billed_in: (data.usageMetadata?.promptTokenCount ?? 0) - (data.usageMetadata?.cachedContentTokenCount ?? 0),
        out: data.usageMetadata?.candidatesTokenCount ?? 0,
        cached: data.usageMetadata?.cachedContentTokenCount ?? 0,
        cache_write: 0,
      },
    };
  } catch (e) {
    return { ok: false, status: 'failed', latency_ms: Date.now() - t0, error: `gemini fetch: ${String(e.message ?? e).slice(0, 300)}` };
  }
}

export const PROVIDERS = { openai: callOpenAI, anthropic: callAnthropic, gemini: callGemini };
