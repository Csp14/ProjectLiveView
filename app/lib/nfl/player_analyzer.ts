import { PlayerInput, PlayerProjection, BaselineProjection, OutcomeDistribution } from './types';
import { calculateBaselineProjection } from './baseline_projections';
import { calculateOutcomeDistribution, generateDistributionExplanation } from './outcome_distribution';
import { calculateContextAdjustments, applyAdjustments, generateAdjustmentExplanation, ContextMultipliers } from './context_adjustments';

/**
 * Main function: Analyze an NFL player's performance projection
 * Returns a complete projection with ranges, probabilities, and explanations
 */
export function analyzePlayerPerformance(input: PlayerInput): PlayerProjection {
  // Step 1: Calculate baseline projection
  const baseline = calculateBaselineProjection(input);
  
  // Step 2: Calculate outcome distribution (ranges and probabilities)
  const distribution = calculateOutcomeDistribution(baseline, input);
  
  // Step 3: Calculate context adjustments
  const contextMultipliers = calculateContextAdjustments(input);
  
  // Step 4: Apply adjustments to key values
  const adjustedMedian = applyAdjustments(distribution.median, contextMultipliers);
  const adjustedFloor = applyAdjustments(distribution.floor, contextMultipliers);
  const adjustedCeiling = applyAdjustments(distribution.ceiling, contextMultipliers);
  
  // Step 5: Generate explanations
  const explanation = generateProjectionExplanation(input, baseline, distribution, contextMultipliers);
  const confidenceNote = generateConfidenceNote(input.confidence);
  
  return {
    player: input,
    baseline,
    distribution,
    adjustedMedian,
    adjustedFloor,
    adjustedCeiling,
    explanation,
    confidenceNote,
  };
}

/**
 * Generate a comprehensive plain-English explanation
 */
function generateProjectionExplanation(
  input: PlayerInput,
  baseline: BaselineProjection,
  distribution: OutcomeDistribution,
  contextMultipliers: ContextMultipliers
): string {
  const { name, position, opponent } = input;
  
  let explanation = `${name} (${position}) vs ${opponent}: `;
  
  // Usage context
  const avgUsage = (input.snapPercentage + input.targetShareOrCarryShare) / 2;
  if (avgUsage >= 70) {
    explanation += 'This player has elite usage as a focal point of the offense. ';
  } else if (avgUsage >= 50) {
    explanation += 'This player has solid usage in a featured role. ';
  } else if (avgUsage >= 30) {
    explanation += 'This player has limited usage in a complementary role. ';
  } else {
    explanation += 'This player has very limited usage. ';
  }
  
  // Distribution explanation
  explanation += generateDistributionExplanation(distribution, position);
  explanation += ' ';
  
  // Context adjustments
  explanation += generateAdjustmentExplanation(input, contextMultipliers);
  
  return explanation;
}

/**
 * Generate confidence note based on user's confidence level
 */
function generateConfidenceNote(confidence: number): string {
  if (confidence < 0.5) {
    return 'Low confidence: These projections have high uncertainty due to limited or unreliable input data. Use with caution.';
  } else if (confidence < 0.7) {
    return 'Moderate confidence: These projections are based on reasonable inputs but have notable uncertainty.';
  } else if (confidence < 0.85) {
    return 'Good confidence: These projections are based on reliable inputs with manageable uncertainty.';
  } else {
    return 'High confidence: These projections are based on strong, reliable inputs with low uncertainty.';
  }
}

/**
 * Validate player input before processing
 */
export function validatePlayerInput(input: PlayerInput): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!input.name || input.name.trim() === '') {
    errors.push('Player name is required');
  }
  
  if (!input.opponent || input.opponent.trim() === '') {
    errors.push('Opponent team is required');
  }
  
  if (input.projectedTeamPoints < 0 || input.projectedTeamPoints > 60) {
    errors.push('Projected team points must be between 0 and 60');
  }
  
  if (input.snapPercentage < 0 || input.snapPercentage > 100) {
    errors.push('Snap percentage must be between 0 and 100');
  }
  
  if (input.targetShareOrCarryShare < 0 || input.targetShareOrCarryShare > 100) {
    errors.push('Target/carry share must be between 0 and 100');
  }
  
  if (input.redZoneUsage < 0 || input.redZoneUsage > 100) {
    errors.push('Red zone usage must be between 0 and 100');
  }
  
  if (input.confidence < 0 || input.confidence > 1) {
    errors.push('Confidence must be between 0 and 1');
  }
  
  if (input.defensiveMatchupRating !== undefined) {
    if (input.defensiveMatchupRating < 1 || input.defensiveMatchupRating > 10) {
      errors.push('Defensive matchup rating must be between 1 and 10');
    }
  }
  
  return {
    valid: errors.length === 0,
    errors,
  };
}
