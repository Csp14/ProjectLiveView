import { BetLeg } from '../types';

export interface ParlayResult {
  combinedProb: number;
  combinedOdds: number;
  payoutMultiple: number;
}

export function combineParlay(legs: BetLeg[]): ParlayResult {
  const combinedProb = legs.reduce((p, leg) => p * leg.probability, 1);
  const combinedOdds = legs.reduce((o, leg) => o * leg.decimalOdds, 1);
  return {
    combinedProb,
    combinedOdds,
    payoutMultiple: combinedOdds,
  };
}

export function penalizeForCorrelation(
  probability: number,
  correlation: number
): number {
  if (correlation > 0.85) return -1; // signal to block
  if (correlation > 0.6) {
    return probability * (1 - correlation * 0.15);
  }
  return probability;
}

export function applyParlaySizeReduction(
  kelly: number,
  payoutMultiple: number
): number {
  return kelly / Math.pow(payoutMultiple, 1.3);
}
