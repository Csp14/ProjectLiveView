import { BaselineProjection, OutcomeDistribution, PlayerInput, Volatility } from './types';

/**
 * Calculate outcome distribution ranges and probabilities
 * This converts a baseline projection into a realistic range of outcomes
 */

export function calculateOutcomeDistribution(
  baseline: BaselineProjection,
  input: PlayerInput
): OutcomeDistribution {
  const { fantasyPoints } = baseline;
  const { position, confidence, snapPercentage, targetShareOrCarryShare } = input;
  
  // Calculate volatility score based on usage and position
  const volatilityScore = calculateVolatilityScore(position, snapPercentage, targetShareOrCarryShare);
  
  // Determine volatility category
  const volatility = getVolatilityCategory(volatilityScore);
  
  // Calculate percentile ranges
  // Higher volatility = wider ranges
  const spreadFactor = 1 + (volatilityScore * 0.5); // 1.0 to 1.5x
  const confidenceFactor = 0.8 + (confidence * 0.4); // 0.8 to 1.2x
  
  // 25th percentile (floor) - things go wrong
  const floor = Math.max(0, fantasyPoints * 0.6 * confidenceFactor);
  
  // 50th percentile (median) - expected outcome
  const median = fantasyPoints * confidenceFactor;
  
  // 75th percentile (ceiling) - things go well
  const ceiling = fantasyPoints * 1.4 * spreadFactor * confidenceFactor;
  
  // 90th percentile (boom) - exceptional game
  const boom = fantasyPoints * 1.8 * spreadFactor * confidenceFactor;
  
  // Calculate bust probability (below 25th percentile)
  // Higher volatility = higher bust risk
  const bustProbability = Math.min(0.35, 0.15 + (volatilityScore * 0.2));
  
  // Calculate boom probability (above 90th percentile)
  // Higher volatility = higher boom potential
  const boomProbability = Math.min(0.15, 0.05 + (volatilityScore * 0.1));
  
  return {
    floor: Math.round(floor * 10) / 10,
    median: Math.round(median * 10) / 10,
    ceiling: Math.round(ceiling * 10) / 10,
    boom: Math.round(boom * 10) / 10,
    bustProbability: Math.round(bustProbability * 100) / 100,
    boomProbability: Math.round(boomProbability * 100) / 100,
    volatility,
    volatilityScore: Math.round(volatilityScore * 100) / 100,
  };
}

/**
 * Calculate a volatility score (0-1) based on player usage and position
 */
function calculateVolatilityScore(
  position: string,
  snapPct: number,
  shareOfWork: number
): number {
  // Base volatility by position
  const positionVolatility: Record<string, number> = {
    'QB': 0.3,  // QBs relatively stable
    'RB': 0.5,  // RBs medium volatility
    'WR': 0.7,  // WRs more volatile
    'TE': 0.6,  // TEs medium-high volatility
  };
  
  const baseVol = positionVolatility[position] || 0.5;
  
  // Lower usage = higher volatility (boom/bust)
  const usageFactor = snapPct < 50 ? 1.3 : (snapPct < 70 ? 1.1 : 0.9);
  
  // Lower share of work = higher volatility
  const shareFactor = shareOfWork < 15 ? 1.3 : (shareOfWork < 25 ? 1.1 : 0.9);
  
  const volatilityScore = baseVol * usageFactor * shareFactor;
  
  // Clamp to 0-1 range
  return Math.min(1, Math.max(0, volatilityScore));
}

/**
 * Convert numeric volatility score to category
 */
function getVolatilityCategory(score: number): Volatility {
  if (score < 0.4) return 'LOW';
  if (score < 0.7) return 'MEDIUM';
  return 'HIGH';
}

/**
 * Generate a plain-English explanation of the distribution
 */
export function generateDistributionExplanation(
  distribution: OutcomeDistribution,
  position: string
): string {
  const { volatility, bustProbability, boomProbability } = distribution;
  
  let explanation = '';
  
  if (volatility === 'HIGH') {
    explanation = `This ${position} has high volatility, meaning outcomes can vary significantly. `;
    explanation += `There's a ${(bustProbability * 100).toFixed(0)}% chance of underperformance and `;
    explanation += `a ${(boomProbability * 100).toFixed(0)}% chance of an exceptional game. `;
    explanation += 'Consider this a boom-or-bust option.';
  } else if (volatility === 'MEDIUM') {
    explanation = `This ${position} has moderate volatility with a reasonably predictable range. `;
    explanation += `Bust risk is ${(bustProbability * 100).toFixed(0)}% and boom upside is ${(boomProbability * 100).toFixed(0)}%. `;
    explanation += 'A solid, balanced option with manageable risk.';
  } else {
    explanation = `This ${position} has low volatility, indicating consistent, predictable performance. `;
    explanation += `Minimal bust risk (${(bustProbability * 100).toFixed(0)}%) with limited boom upside (${(boomProbability * 100).toFixed(0)}%). `;
    explanation += 'A safe, floor option with a narrow outcome range.';
  }
  
  return explanation;
}
