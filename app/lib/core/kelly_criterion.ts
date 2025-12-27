import { calculateEV } from './ev_calculator';

export function calculateKelly(
  probability: number,
  decimalOdds: number,
  confidence: number = 1.0
): number {
  const b = decimalOdds - 1;
  const ev = calculateEV(probability, decimalOdds);
  if (ev <= 0) return 0;
  const fullKelly = (probability * (b + 1) - 1) / b;
  return Math.max(0, fullKelly) * confidence;
}

export function applyFractionalKelly(
  fullKelly: number,
  riskTolerance: 'low' | 'medium' | 'high'
): number {
  const fractions = { low: 0.25, medium: 0.5, high: 0.75 };
  return fullKelly * fractions[riskTolerance];
}
