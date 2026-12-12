/**
 * Per-model token pricing configuration for external AI providers.
 *
 * Replaces hardcoded provider cost constants with explicit USD-per-1M-token rates
 * keyed by model identifier, supporting runtime overrides via options or
 * `AGENT_MODEL_PRICING_JSON` environment variable.
 */

export interface ModelPricing {
  /** USD cost per 1,000,000 input (prompt) tokens. */
  inputPer1MTokensUsd: number;
  /** USD cost per 1,000,000 output (completion) tokens. */
  outputPer1MTokensUsd: number;
  /** Default expected prompt tokens per scientific task for upfront budget reservation. */
  defaultEstimatedPromptTokens: number;
  /** Default expected completion tokens per scientific task for upfront budget reservation. */
  defaultEstimatedCompletionTokens: number;
  /** Optional safety multiplier (>= 1) applied to upfront cost forecast. */
  forecastSafetyFactor?: number;
}

export interface ResolvedModelPricing {
  model: string;
  matchedKey: string;
  pricing: ModelPricing;
  isFallback: boolean;
}

/**
 * Conservative fallback pricing used ONLY when a custom model has no explicit entry
 * in `DEFAULT_MODEL_PRICING` or user overrides.
 */
export const CONSERVATIVE_FALLBACK_PRICING: ModelPricing = {
  inputPer1MTokensUsd: 5.0,
  outputPer1MTokensUsd: 15.0,
  defaultEstimatedPromptTokens: 2000,
  defaultEstimatedCompletionTokens: 800,
  forecastSafetyFactor: 1.25,
};

/**
 * Baseline catalog of per-model token rates (USD per 1M tokens).
 * Operators can override any model or add new models via `modelPricing` options
 * or `AGENT_MODEL_PRICING_JSON` without modifying source code.
 */
export const DEFAULT_MODEL_PRICING: Record<string, ModelPricing> = {
  'gpt-4o-mini': {
    inputPer1MTokensUsd: 0.15,
    outputPer1MTokensUsd: 0.6,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 700,
    forecastSafetyFactor: 1.2,
  },
  'gpt-4o': {
    inputPer1MTokensUsd: 2.5,
    outputPer1MTokensUsd: 10.0,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 700,
    forecastSafetyFactor: 1.2,
  },
  'gpt-4.1-mini': {
    inputPer1MTokensUsd: 0.4,
    outputPer1MTokensUsd: 1.6,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 700,
    forecastSafetyFactor: 1.2,
  },
  'gpt-4.1': {
    inputPer1MTokensUsd: 2.0,
    outputPer1MTokensUsd: 8.0,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 700,
    forecastSafetyFactor: 1.2,
  },
  'o3-mini': {
    inputPer1MTokensUsd: 1.1,
    outputPer1MTokensUsd: 4.4,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 1200,
    forecastSafetyFactor: 1.25,
  },
  'gemini-2.5-flash': {
    inputPer1MTokensUsd: 0.3,
    outputPer1MTokensUsd: 2.5,
    defaultEstimatedPromptTokens: 2000,
    defaultEstimatedCompletionTokens: 800,
    forecastSafetyFactor: 1.2,
  },
  'gemini-2.5-pro': {
    inputPer1MTokensUsd: 1.25,
    outputPer1MTokensUsd: 10.0,
    defaultEstimatedPromptTokens: 2000,
    defaultEstimatedCompletionTokens: 800,
    forecastSafetyFactor: 1.2,
  },
  'claude-3-5-haiku': {
    inputPer1MTokensUsd: 0.8,
    outputPer1MTokensUsd: 4.0,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 700,
    forecastSafetyFactor: 1.2,
  },
  'claude-3-7-sonnet': {
    inputPer1MTokensUsd: 3.0,
    outputPer1MTokensUsd: 15.0,
    defaultEstimatedPromptTokens: 1800,
    defaultEstimatedCompletionTokens: 700,
    forecastSafetyFactor: 1.2,
  },
};

function isFiniteNonNegative(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v) && v >= 0;
}

/**
 * Parses `AGENT_MODEL_PRICING_JSON` (when provided) into validated per-model pricing overrides.
 * Example env value:
 *   {"my-model":{"inputPer1MTokensUsd":0.5,"outputPer1MTokensUsd":1.5}}
 */
export function parseEnvModelPricing(rawJson = process.env.AGENT_MODEL_PRICING_JSON): Record<string, ModelPricing> {
  if (!rawJson || !rawJson.trim()) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch (err) {
    throw new Error(
      `AGENT_MODEL_PRICING_JSON inválido: ${err instanceof Error ? err.message : String(err)}`
    );
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('AGENT_MODEL_PRICING_JSON deve ser um objeto JSON mapeando modelo -> tarifas.');
  }

  const out: Record<string, ModelPricing> = {};
  for (const [modelName, cfg] of Object.entries(parsed as Record<string, unknown>)) {
    if (!cfg || typeof cfg !== 'object' || Array.isArray(cfg)) {
      throw new Error(`Configuração de preço inválida para modelo '${modelName}'.`);
    }
    const c = cfg as Partial<ModelPricing>;
    if (!isFiniteNonNegative(c.inputPer1MTokensUsd) || !isFiniteNonNegative(c.outputPer1MTokensUsd)) {
      throw new Error(
        `Modelo '${modelName}' exige inputPer1MTokensUsd e outputPer1MTokensUsd numéricos não negativos.`
      );
    }
    out[modelName] = {
      inputPer1MTokensUsd: c.inputPer1MTokensUsd,
      outputPer1MTokensUsd: c.outputPer1MTokensUsd,
      defaultEstimatedPromptTokens: isFiniteNonNegative(c.defaultEstimatedPromptTokens)
        ? c.defaultEstimatedPromptTokens
        : 1800,
      defaultEstimatedCompletionTokens: isFiniteNonNegative(c.defaultEstimatedCompletionTokens)
        ? c.defaultEstimatedCompletionTokens
        : 700,
      forecastSafetyFactor:
        typeof c.forecastSafetyFactor === 'number' && Number.isFinite(c.forecastSafetyFactor) && c.forecastSafetyFactor >= 1
          ? c.forecastSafetyFactor
          : 1.2,
    };
  }
  return out;
}

/**
 * Resolves pricing for a specific model name, checking explicit overrides, then env overrides,
 * then exact match in `DEFAULT_MODEL_PRICING`, then longest prefix match (e.g. `gpt-4o-mini-2024-07-18`),
 * and finally `CONSERVATIVE_FALLBACK_PRICING`.
 */
export function resolveModelPricing(
  model: string,
  overrides?: Record<string, ModelPricing>,
  envPricing: Record<string, ModelPricing> = parseEnvModelPricing()
): ResolvedModelPricing {
  const catalog: Record<string, ModelPricing> = {
    ...DEFAULT_MODEL_PRICING,
    ...envPricing,
    ...(overrides ?? {}),
  };

  if (catalog[model]) {
    return { model, matchedKey: model, pricing: catalog[model], isFallback: false };
  }

  // Match versioned model snapshots like `gpt-4o-mini-2024-07-18` -> `gpt-4o-mini`
  const prefixMatches = Object.keys(catalog)
    .filter((key) => model.startsWith(`${key}-`) || model.startsWith(`${key}:`))
    .sort((a, b) => b.length - a.length);

  if (prefixMatches.length > 0) {
    const matchedKey = prefixMatches[0];
    return { model, matchedKey, pricing: catalog[matchedKey], isFallback: false };
  }

  return {
    model,
    matchedKey: 'conservative-fallback',
    pricing: CONSERVATIVE_FALLBACK_PRICING,
    isFallback: true,
  };
}

/** Computes exact USD cost from token counts and resolved per-model rates. */
export function calculateTokenCostUsd(
  promptTokens: number,
  completionTokens: number,
  pricing: ModelPricing
): number {
  const safePrompt = Math.max(0, promptTokens);
  const safeCompletion = Math.max(0, completionTokens);
  const usd =
    (safePrompt / 1_000_000) * pricing.inputPer1MTokensUsd +
    (safeCompletion / 1_000_000) * pricing.outputPer1MTokensUsd;
  return Number(usd.toFixed(6));
}

/** Estimates upfront task cost in USD using model-specific token rates and prompt size. */
export function estimateTaskCostFromPricing(
  pricing: ModelPricing,
  estimatedPromptChars?: number
): number {
  const promptTokens =
    estimatedPromptChars && estimatedPromptChars > 0
      ? Math.max(pricing.defaultEstimatedPromptTokens, Math.ceil(estimatedPromptChars / 4))
      : pricing.defaultEstimatedPromptTokens;
  const completionTokens = pricing.defaultEstimatedCompletionTokens;
  const safetyFactor = Math.max(1, pricing.forecastSafetyFactor ?? 1.2);
  const baseUsd = calculateTokenCostUsd(promptTokens, completionTokens, pricing);
  return Number((baseUsd * safetyFactor).toFixed(6));
}
