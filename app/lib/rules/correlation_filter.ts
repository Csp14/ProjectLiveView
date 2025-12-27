export interface CorrelationAssessment {
  score: number;
  penaltyFactor: number;
  blocked: boolean;
}

export function assessCorrelation(correlation: number): CorrelationAssessment {
  if (correlation > 0.85) {
    return {
      score: correlation,
      penaltyFactor: 0,
      blocked: true,
    };
  }
  
  if (correlation > 0.6) {
    return {
      score: correlation,
      penaltyFactor: correlation * 0.15,
      blocked: false,
    };
  }
  
  return {
    score: correlation,
    penaltyFactor: 0,
    blocked: false,
  };
}
