import { PlayerInput, GameContext } from './types';

/**
 * Apply context-based adjustments to projections
 * These are small multipliers based on game script and matchup factors
 */

export interface ContextMultipliers {
  gameScriptMultiplier: number;
  matchupMultiplier: number;
  usageMultiplier: number;
  confidenceMultiplier: number;
  totalMultiplier: number;
}

export function calculateContextAdjustments(input: PlayerInput): ContextMultipliers {
  const gameScriptMultiplier = getGameScriptMultiplier(input.gameContext, input.position);
  const matchupMultiplier = getMatchupMultiplier(input.defensiveMatchupRating);
  const usageMultiplier = getUsageMultiplier(input.snapPercentage, input.targetShareOrCarryShare);
  const confidenceMultiplier = getConfidenceMultiplier(input.confidence);
  
  // Total multiplier is product of individual multipliers
  // Typically ranges from 0.8 to 1.2
  const totalMultiplier = 
    gameScriptMultiplier * 
    matchupMultiplier * 
    usageMultiplier * 
    confidenceMultiplier;
  
  return {
    gameScriptMultiplier,
    matchupMultiplier,
    usageMultiplier,
    confidenceMultiplier,
    totalMultiplier,
  };
}

/**
 * Game script adjustments based on team being favored/underdog
 */
function getGameScriptMultiplier(gameContext: GameContext, position: string): number {
  // Favored teams typically pass less in 2nd half (up big)
  // Underdogs pass more (playing from behind)
  
  if (gameContext === 'neutral') return 1.0;
  
  if (position === 'QB' || position === 'WR' || position === 'TE') {
    // Pass catchers benefit from underdog script
    return gameContext === 'underdog' ? 1.08 : 0.95;
  }
  
  if (position === 'RB') {
    // RBs benefit from favored script (more running when winning)
    return gameContext === 'favored' ? 1.08 : 0.95;
  }
  
  return 1.0;
}

/**
 * Matchup adjustments based on defensive rating
 */
function getMatchupMultiplier(defensiveRating?: number): number {
  if (!defensiveRating) return 1.0;
  
  // Rating 1-10 where 10 = worst defense (best matchup)
  // Convert to multiplier: 1 = 0.85x, 10 = 1.15x
  const multiplier = 0.85 + (defensiveRating - 1) * 0.033;
  
  return Math.round(multiplier * 100) / 100;
}

/**
 * Usage concentration multiplier
 * High usage = slight boost (offense runs through them)
 * Low usage = slight penalty (limited role)
 */
function getUsageMultiplier(snapPct: number, shareOfWork: number): number {
  // Average the two usage metrics
  const avgUsage = (snapPct + shareOfWork) / 2;
  
  if (avgUsage >= 70) return 1.05; // Heavy usage
  if (avgUsage >= 50) return 1.0;  // Normal usage
  if (avgUsage >= 30) return 0.97; // Limited usage
  return 0.92; // Very limited usage
}

/**
 * Confidence multiplier (user's confidence in their inputs)
 */
function getConfidenceMultiplier(confidence: number): number {
  // Don't adjust too much based on confidence
  // Range: 0.95 to 1.05
  return 0.95 + (confidence * 0.1);
}

/**
 * Apply adjustments to a baseline value
 */
export function applyAdjustments(
  baselineValue: number,
  multipliers: ContextMultipliers
): number {
  return Math.round(baselineValue * multipliers.totalMultiplier * 10) / 10;
}

/**
 * Generate explanation of adjustments
 */
export function generateAdjustmentExplanation(
  input: PlayerInput,
  _multipliers: ContextMultipliers
): string {
  const parts: string[] = [];
  
  // Game script
  if (input.gameContext === 'favored') {
    if (input.position === 'RB') {
      parts.push('favored game script boosts RB usage');
    } else {
      parts.push('favored game script may limit pass volume');
    }
  } else if (input.gameContext === 'underdog') {
    if (input.position === 'QB' || input.position === 'WR' || input.position === 'TE') {
      parts.push('underdog game script boosts passing attack');
    } else {
      parts.push('underdog game script may limit rushing');
    }
  }
  
  // Matchup
  if (input.defensiveMatchupRating) {
    if (input.defensiveMatchupRating >= 7) {
      parts.push('favorable matchup vs weak defense');
    } else if (input.defensiveMatchupRating <= 4) {
      parts.push('challenging matchup vs strong defense');
    }
  }
  
  // Usage
  const avgUsage = (input.snapPercentage + input.targetShareOrCarryShare) / 2;
  if (avgUsage >= 70) {
    parts.push('heavy usage concentration');
  } else if (avgUsage < 40) {
    parts.push('limited role in offense');
  }
  
  // Confidence
  if (input.confidence < 0.6) {
    parts.push('low confidence in projection inputs');
  } else if (input.confidence > 0.85) {
    parts.push('high confidence in projection inputs');
  }
  
  if (parts.length === 0) {
    return 'No significant context adjustments applied.';
  }
  
  return 'Adjustments: ' + parts.join(', ') + '.';
}
