export function optimizePayoutMultiple(
  ev: number,
  kelly: number
): { targetPayout: number; score: number } {
  const bands = [
    { min: 1.2, max: 1.6, label: 'low' },
    { min: 1.7, max: 2.2, label: 'optimal' },
    { min: 2.3, max: 3.0, label: 'high' },
  ];

  let bestScore = -Infinity;
  let targetPayout = 1.85; // default

  bands.forEach(band => {
    const midpoint = (band.min + band.max) / 2;
    // Score based on: log growth vs. drawdown risk
    const logGrowth = Math.log(1 + kelly * (midpoint - 1));
    const drawdownPenalty = (midpoint - 1.5) * 0.1; // penalize extreme payouts
    const score = logGrowth - drawdownPenalty;

    if (score > bestScore) {
      bestScore = score;
      targetPayout = midpoint;
    }
  });

  return { targetPayout: Math.round(targetPayout * 100) / 100, score: bestScore };
}
