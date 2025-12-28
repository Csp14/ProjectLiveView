export interface BetLeg {
  probability: number;
  decimalOdds: number;
  confidence: number;
}

export interface Bet {
  type: 'single' | 'parlay';
  probability?: number;
  decimalOdds?: number;
  confidence?: number;
  legs?: BetLeg[];
  correlation?: number;
}

export interface BankrollState {
  total: number;
  riskTolerance: 'low' | 'medium' | 'high';
  dailyCap: number;
  currentDailyExposure: number;
}

export interface DecisionInput {
  ev: number;
  effectiveKelly: number;
  bankroll: number;
  dailyExposure: number;
  dailyCap: number;
  payoutMultiple: number;
}

export interface DecisionOutput {
  action: 'BET' | 'REDUCE' | 'SKIP';
  reason: string;
  stakeSizes: {
    conservative: number;
    standard: number;
    aggressive: number;
  };
  riskLevel: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface Recommendation extends DecisionOutput {
  ev: number;
  kelly: number;
  effectiveKelly: number;
  payoutMultiple: number;
  explanation: string;
}
