import { logger } from "./logger.js";

const PRICING: Record<string, { input: number; cached: number; output: number }> = {
  "gpt-5.2": { input: 1.75, cached: 0.175, output: 14.0 },
  "gpt-5.2-chat-latest": { input: 1.75, cached: 0.175, output: 14.0 },
  "gpt-5.2-pro": { input: 21.0, cached: 0.0, output: 168.0 },
  "gpt-5.1": { input: 1.25, cached: 0.125, output: 10.0 },
  "gpt-5.1-chat-latest": { input: 1.25, cached: 0.125, output: 10.0 },
  "gpt-5": { input: 1.25, cached: 0.125, output: 10.0 },
  "gpt-5-chat-latest": { input: 1.25, cached: 0.125, output: 10.0 },
  "gpt-5-mini": { input: 0.25, cached: 0.025, output: 2.0 },
  "gpt-5-nano": { input: 0.05, cached: 0.005, output: 0.4 },
  "gpt-4.1": { input: 2.0, cached: 0.5, output: 8.0 },
  "gpt-4.1-mini": { input: 0.4, cached: 0.1, output: 1.6 },
  "gpt-4.1-nano": { input: 0.1, cached: 0.025, output: 0.4 }
};

export interface OpenAiUsage {
  input_tokens: number;
  output_tokens: number;
  input_tokens_details?: {
    cached_tokens?: number;
  };
  output_tokens_details?: {
    reasoning_tokens?: number;
  };
}

interface AggregatedUsage {
  input: number;
  cached: number;
  output: number;
  reasoning: number;
}

function calculateCostUsd(model: string, usage: AggregatedUsage): number {
  const rates = PRICING[model];
  if (!rates) {
    return 0;
  }

  const inputCost = usage.input * rates.input;
  const cachedCost = usage.cached * rates.cached;
  const outputCost = usage.output * rates.output;
  return (inputCost + cachedCost + outputCost) / 1_000_000;
}

function aggregateUsage(usages: OpenAiUsage | OpenAiUsage[]): AggregatedUsage {
  const usageList = Array.isArray(usages) ? usages : [usages];

  return usageList.reduce<AggregatedUsage>(
    (total, usage) => {
      total.input += usage.input_tokens ?? 0;
      total.cached += usage.input_tokens_details?.cached_tokens ?? 0;
      total.output += usage.output_tokens ?? 0;
      total.reasoning += usage.output_tokens_details?.reasoning_tokens ?? 0;
      return total;
    },
    {
      input: 0,
      cached: 0,
      output: 0,
      reasoning: 0
    }
  );
}

export function formatUsageMarkdown(model: string, usage: OpenAiUsage | OpenAiUsage[]): string {
  const totalUsage = aggregateUsage(usage);
  const cost = calculateCostUsd(model, totalUsage);
  const tokenTable = Object.entries(totalUsage)
    .map(([key, value]) => `| ${key[0].toUpperCase()}${key.slice(1)} | ${value} |`)
    .join("\n");

  return [
    "# Usage",
    "",
    `**Model**: \`${model}\``,
    "",
    "|    | Tokens |",
    "|----|--------|",
    tokenTable,
    "",
    `**Total cost**: $${cost.toFixed(6)}`
  ].join("\n");
}

export function printUsage(model: string, usage: OpenAiUsage | OpenAiUsage[]): void {
  const total = aggregateUsage(usage);
  const cost = calculateCostUsd(model, total);

  logger.info("OpenAI usage", {
    model,
    inputTokens: total.input,
    cachedTokens: total.cached,
    outputTokens: total.output,
    reasoningTokens: total.reasoning,
    totalCostUsd: Number(cost.toFixed(6))
  });

  console.error("----------- Usage -----------");
  console.error(`Model: ${model}`);
  console.error(`Input (tokens): ${total.input}`);
  console.error(`Cached (tokens): ${total.cached}`);
  console.error(`Output (tokens): ${total.output}`);
  console.error(`Reasoning (tokens): ${total.reasoning}`);
  console.error(`Total cost (USD): $${cost.toFixed(6)}`);
}
