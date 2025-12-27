import { NextRequest, NextResponse } from 'next/server';
import { calculateEV } from '@/app/lib/core/ev_calculator';
import { calculateKelly, applyFractionalKelly } from '@/app/lib/core/kelly_criterion';
import { combineParlay, penalizeForCorrelation, applyParlaySizeReduction } from '@/app/lib/core/parlay_engine';
import { recommendAction } from '@/app/lib/rules/decision_engine';
import { assessCorrelation } from '@/app/lib/rules/correlation_filter';
import { Bet, Recommendation } from '@/app/lib/types';

interface CalculateRequest {
  bankroll: number;
  riskTolerance: 'low' | 'medium' | 'high';
  dailyCap: number;
  bet: Bet;
  currentDailyExposure: number;
}

export async function POST(request: NextRequest) {
  try {
    const body: CalculateRequest = await request.json();
    const { bankroll, riskTolerance, dailyCap, bet, currentDailyExposure } = body;

    // Validate input
    if (!bankroll || bankroll <= 0) {
      return NextResponse.json(
        { error: 'Invalid bankroll amount' },
        { status: 400 }
      );
    }

    let probability: number;
    let decimalOdds: number;
    let confidence: number;
    let payoutMultiple: number;

    if (bet.type === 'parlay') {
      if (!bet.legs || bet.legs.length === 0) {
        return NextResponse.json(
          { error: 'Parlay must have at least one leg' },
          { status: 400 }
        );
      }

      // Check correlation
      const correlation = bet.correlation || 0;
      const correlationCheck = assessCorrelation(correlation);

      if (correlationCheck.blocked) {
        return NextResponse.json({
          ev: 0,
          kelly: 0,
          effectiveKelly: 0,
          payoutMultiple: 0,
          recommendation: {
            action: 'SKIP',
            reason: 'Parlay blocked due to high correlation (>0.85)',
            stakeSizes: { conservative: 0, standard: 0, aggressive: 0 },
            riskLevel: 'HIGH',
          },
          explanation: 'The legs of this parlay are too correlated. Highly correlated parlays significantly increase risk without proportional reward.',
        });
      }

      // Combine parlay legs
      const parlayResult = combineParlay(bet.legs);
      probability = parlayResult.combinedProb;
      decimalOdds = parlayResult.combinedOdds;
      payoutMultiple = parlayResult.payoutMultiple;

      // Apply correlation penalty if needed
      if (correlationCheck.penaltyFactor > 0) {
        probability = penalizeForCorrelation(probability, correlation);
      }

      // Use average confidence of legs
      confidence = bet.legs.reduce((sum, leg) => sum + leg.confidence, 0) / bet.legs.length;
    } else {
      // Single bet
      probability = bet.probability!;
      decimalOdds = bet.decimalOdds!;
      confidence = bet.confidence || 1.0;
      payoutMultiple = decimalOdds;
    }

    // Calculate EV
    const ev = calculateEV(probability, decimalOdds);

    // Calculate Kelly
    let kelly = calculateKelly(probability, decimalOdds, confidence);

    // Apply fractional Kelly based on risk tolerance
    kelly = applyFractionalKelly(kelly, riskTolerance);

    // Apply parlay size reduction if it's a parlay
    let effectiveKelly = kelly;
    if (bet.type === 'parlay') {
      effectiveKelly = applyParlaySizeReduction(kelly, payoutMultiple);
    }

    // Get decision recommendation
    const dailyCapAmount = bankroll * dailyCap;
    const recommendation = recommendAction({
      ev,
      effectiveKelly,
      bankroll,
      dailyExposure: currentDailyExposure,
      dailyCap: dailyCapAmount,
      payoutMultiple,
    });

    // Generate explanation
    const explanation = generateExplanation(
      ev,
      probability,
      payoutMultiple,
      recommendation.action,
      bet.type
    );

    const response: Recommendation = {
      ev,
      kelly,
      effectiveKelly,
      payoutMultiple,
      ...recommendation,
      explanation,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Calculation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

function generateExplanation(
  ev: number,
  probability: number,
  payoutMultiple: number,
  action: string,
  betType: string
): string {
  const evPercent = (ev * 100).toFixed(2);
  const probPercent = (probability * 100).toFixed(2);

  if (action === 'SKIP') {
    if (ev <= 0) {
      return `This ${betType} has a negative expected value (${evPercent}%). The implied win probability (${probPercent}%) doesn't justify the odds. SKIP this bet.`;
    }
    return `While this bet has positive EV, it exceeds safe bankroll limits. SKIP to protect your bankroll.`;
  }

  if (action === 'REDUCE') {
    return `This ${betType} shows positive value (${evPercent}% EV, ${probPercent}% win probability), but the recommended stake exceeds daily exposure limits. BET at the reduced stake to stay within safe limits.`;
  }

  let riskAssessment = '';
  if (payoutMultiple > 3.0) {
    riskAssessment = ' This is a high-variance bet, so stake size is conservatively reduced.';
  } else if (payoutMultiple > 2.2) {
    riskAssessment = ' This is a moderate-variance bet with good upside.';
  } else {
    riskAssessment = ' This is a relatively low-variance bet with steady expected growth.';
  }

  return `Excellent opportunity! This ${betType} has ${evPercent}% expected value with a ${probPercent}% win probability at ${payoutMultiple.toFixed(2)}x payout.${riskAssessment}`;
}
