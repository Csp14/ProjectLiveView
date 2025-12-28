import { DecisionInput, DecisionOutput } from '../types';
import { formatStake } from '../utils';
import { getCapForPayout } from './bankroll_caps';

export function recommendAction(input: DecisionInput): DecisionOutput {
  // 1. Check EV
  if (input.ev <= 0) {
    return {
      action: 'SKIP',
      reason: 'No edge detected (EV ≤ 0)',
      stakeSizes: { conservative: 0, standard: 0, aggressive: 0 },
      riskLevel: 'LOW',
    };
  }

  // 2. Calculate recommended stake
  const standardStake = input.effectiveKelly * input.bankroll;

  // 3. Check bankroll caps
  const capPercent = getCapForPayout(input.payoutMultiple);
  const capAmount = input.bankroll * capPercent;

  // 4. Check daily exposure
  const availableExposure = input.dailyCap - input.dailyExposure;

  if (standardStake > capAmount || standardStake > availableExposure) {
    const reducedStake = Math.min(capAmount, availableExposure);
    if (reducedStake < standardStake * 0.3) {
      return {
        action: 'SKIP',
        reason: `Exceeds bankroll cap (${(capPercent * 100).toFixed(2)}%) and daily exposure limit`,
        stakeSizes: { conservative: 0, standard: 0, aggressive: 0 },
        riskLevel: 'HIGH',
      };
    }
    return {
      action: 'REDUCE',
      reason: `Recommended stake (${formatStake(standardStake)}) exceeds available exposure. Max: ${formatStake(reducedStake)}`,
      stakeSizes: {
        conservative: reducedStake * 0.5,
        standard: reducedStake,
        aggressive: Math.min(reducedStake * 1.5, capAmount),
      },
      riskLevel: 'MODERATE',
    };
  }

  return {
    action: 'BET',
    reason: `Solid edge (${(input.ev * 100).toFixed(1)}% EV). Recommended stake = ${formatStake(standardStake)} (${((standardStake / input.bankroll) * 100).toFixed(2)}% of bankroll)`,
    stakeSizes: {
      conservative: standardStake * 0.5,
      standard: standardStake,
      aggressive: Math.min(standardStake * 1.5, capAmount),
    },
    riskLevel: input.ev > 0.15 ? 'LOW' : 'MODERATE',
  };
}
