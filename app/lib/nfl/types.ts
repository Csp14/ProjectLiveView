// NFL Player Performance Analysis Types

export type Position = 'QB' | 'RB' | 'WR' | 'TE';

export type GameContext = 'favored' | 'underdog' | 'neutral';

export type Volatility = 'LOW' | 'MEDIUM' | 'HIGH';

export interface PlayerInput {
  name: string;
  position: Position;
  opponent: string;
  gameContext: GameContext;
  projectedTeamPoints: number;
  
  // Usage metrics
  snapPercentage: number; // 0-100
  targetShareOrCarryShare: number; // 0-100
  redZoneUsage: number; // 0-100
  
  // Confidence in the projection
  confidence: number; // 0-1
  
  // Optional advanced inputs
  defensiveMatchupRating?: number; // 1-10 (10 = worst defense, best matchup)
  coverageType?: 'zone' | 'man' | 'mixed';
  injuryImpact?: 'none' | 'limited' | 'out';
}

export interface BaselineProjection {
  position: Position;
  
  // Position-specific stats
  passingYards?: number;
  passingTDs?: number;
  rushingYards?: number;
  rushingTDs?: number;
  carries?: number;
  targets?: number;
  receptions?: number;
  receivingYards?: number;
  receivingTDs?: number;
  
  // Total fantasy points (PPR scoring)
  fantasyPoints: number;
}

export interface OutcomeDistribution {
  // Percentile ranges
  floor: number; // 25th percentile
  median: number; // 50th percentile
  ceiling: number; // 75th percentile
  boom: number; // 90th percentile
  
  // Probabilities
  bustProbability: number; // 0-1 (below expectation)
  boomProbability: number; // 0-1 (exceptional outcome)
  
  // Risk assessment
  volatility: Volatility;
  volatilityScore: number; // numeric 0-1
}

export interface PlayerProjection {
  player: PlayerInput;
  baseline: BaselineProjection;
  distribution: OutcomeDistribution;
  
  // Context-adjusted values
  adjustedMedian: number;
  adjustedFloor: number;
  adjustedCeiling: number;
  
  // Explanation
  explanation: string;
  confidenceNote: string;
}
