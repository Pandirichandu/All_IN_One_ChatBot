/**
 * Rough token estimator (~4 chars per token for English text)
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  // ~4 chars per token for English, code is slightly less
  return Math.ceil(text.length / 4);
}

/**
 * Format token count nicely
 */
export function formatTokens(count: number): string {
  if (count < 1000) return `${count}`;
  return `${(count / 1000).toFixed(1)}k`;
}

/**
 * Estimate cost given token count and per-1k price
 */
export function estimateCost(tokens: number, costPer1k: number): number {
  return (tokens / 1000) * costPer1k;
}

/**
 * Format cost as USD string
 */
export function formatCost(usd: number): string {
  if (usd === 0) return 'Free';
  if (usd < 0.001) return `<$0.001`;
  if (usd < 0.01) return `$${usd.toFixed(4)}`;
  return `$${usd.toFixed(3)}`;
}

/**
 * Estimate total conversation cost
 */
export function estimateConversationCost(
  totalInputTokens: number,
  totalOutputTokens: number,
  costPer1kInput: number,
  costPer1kOutput: number
): number {
  return estimateCost(totalInputTokens, costPer1kInput) +
         estimateCost(totalOutputTokens, costPer1kOutput);
}
