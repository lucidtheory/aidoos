// Builds system + user messages from prompt/component_prompt.md so the
// markdown file stays the single source of truth for prompt text.

import fs from 'node:fs';
import path from 'node:path';
import { PACK, REPO } from './config.mjs';

const md = fs.readFileSync(path.join(PACK, 'prompt/component_prompt.md'), 'utf8');

function fenced(section) {
  const i = md.indexOf(`## ${section}`);
  const rest = md.slice(i);
  const m = rest.match(/```\n([\s\S]*?)```/);
  return m[1];
}

const SYSTEM_TEMPLATE = fenced('System message');
const USER_TEMPLATE = fenced('User message');

export const PROMPT_VERSION = (md.match(/\*\*Prompt version:\*\*\s*(\S+)/) ?? [null, 'unknown'])[1];

const readRepo = (p) => fs.readFileSync(path.join(REPO, p), 'utf8');
const readPack = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');

function resolveFile(p) {
  // skeletons live in the pack; everything else in the repo
  if (p.startsWith('skeletons/')) return readPack(path.join('prompt', p));
  return readRepo(p);
}

export function buildMessages(task) {
  const extra = (task.extra_context_files ?? [])
    .map((p) => `<EXTRA_CONTEXT path="${p}">\n${resolveFile(p)}\n</EXTRA_CONTEXT>`)
    .join('\n\n');

  const user = USER_TEMPLATE
    .replace(/\{\{FILE:([^}]+)\}\}/g, (_, p) => resolveFile(p.trim()))
    .replace('{{EXTRA_CONTEXT_BLOCKS}}', extra)
    .replace('{{TICKET}}', task.ticket)
    .replace('{{TARGET_FILE}}', task.target_file);

  return { system: SYSTEM_TEMPLATE, user };
}
