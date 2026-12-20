// Eval harness configuration — model register + prices (USD per 1M tokens,
// verified against provider pricing pages 2026-12-19).

export const PACK = '/Users/esdras/Desktop/Projects/aidoos-decision-pack';
export const REPO = '/Users/esdras/Desktop/Projects/biblealbum';
export const RUNS = 3;
export const CONCURRENCY = 3;
export const CALL_TIMEOUT_MS = 300_000; // 5 min hard cap per call

export const MODELS = [
  {
    label: 'gpt-5.4',
    provider: 'openai',
    model: 'gpt-5.4-2026-03-05',        // pinned version, not floating alias
    tier: 'frontier',
    reasoningEffort: 'medium',
    priceIn: 2.50, priceOut: 15.00, priceCachedIn: 0.25,
  },
  {
    label: 'claude-sonnet-5-5',
    provider: 'anthropic',
    model: 'claude-sonnet-5-5',         // pinned alias; effort medium to match
    tier: 'balanced',
    effort: 'medium',
    priceIn: 2.00, priceOut: 10.00, priceCachedIn: 0.10,
  },
  {
    label: 'claude-haiku-5-5',
    provider: 'anthropic',
    model: 'claude-haiku-5-5',
    tier: 'cheap',
    effort: 'medium',
    priceIn: 0.10, priceOut: 0.50, priceCachedIn: 0.01,
  },
];

// Every generated candidate is written here (temporarily, for tsc/eslint),
// then archived under pack/results/generated/.
export const EVAL_PREFIX = '__eval_';
export const EVAL_DIR_IN_REPO = 'src/components';
