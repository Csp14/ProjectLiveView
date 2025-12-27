export function getCapForPayout(payoutMultiple: number): number {
  if (payoutMultiple <= 1.6) return 0.015; // 1.5% of bankroll
  if (payoutMultiple <= 2.2) return 0.0075; // 0.75% of bankroll
  if (payoutMultiple <= 3.0) return 0.003; // 0.3% of bankroll
  return 0.001; // 0.1% of bankroll for high payouts
}

export function checkDailyExposure(
  currentExposure: number,
  dailyCap: number,
  proposedStake: number
): boolean {
  return (currentExposure + proposedStake) <= dailyCap;
}
