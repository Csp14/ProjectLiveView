export function formatStake(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatPercentage(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function formatOdds(odds: number): string {
  return odds.toFixed(2);
}
