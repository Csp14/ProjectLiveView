'use client';

import React, { useState, useEffect } from 'react';
import BankrollInput from './components/BankrollInput';
import BetInput from './components/BetInput';
import ParlayBuilder from './components/ParlayBuilder';
import RecommendationCard from './components/RecommendationCard';
import RiskDashboard from './components/RiskDashboard';
import { BetLeg, Recommendation } from './lib/types';

export default function Home() {
  // Bankroll state
  const [bankroll, setBankroll] = useState<number>(10000);
  const [riskTolerance, setRiskTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  const [dailyCap, setDailyCap] = useState<number>(0.03);
  const [currentDailyExposure, setCurrentDailyExposure] = useState<number>(0);

  // Bet type
  const [betType, setBetType] = useState<'single' | 'parlay'>('single');

  // Single bet state
  const [probability, setProbability] = useState<number>(0.65);
  const [decimalOdds, setDecimalOdds] = useState<number>(1.85);
  const [confidence, setConfidence] = useState<number>(0.8);

  // Parlay state
  const [legs, setLegs] = useState<BetLeg[]>([]);
  const [correlation, setCorrelation] = useState<number>(0);

  // Recommendation state
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Auto-calculate on input change
  useEffect(() => {
    const calculateRecommendation = async () => {
      if (bankroll <= 0) return;

      // Validate inputs
      if (betType === 'single') {
        if (probability <= 0 || decimalOdds < 1 || confidence <= 0) {
          setRecommendation(null);
          return;
        }
      } else {
        if (legs.length === 0) {
          setRecommendation(null);
          return;
        }
      }

      setLoading(true);

      try {
        const response = await fetch('/api/calculate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            bankroll,
            riskTolerance,
            dailyCap,
            bet: {
              type: betType,
              probability: betType === 'single' ? probability : undefined,
              decimalOdds: betType === 'single' ? decimalOdds : undefined,
              confidence: betType === 'single' ? confidence : undefined,
              legs: betType === 'parlay' ? legs : undefined,
              correlation: betType === 'parlay' ? correlation : undefined,
            },
            currentDailyExposure,
          }),
        });

        if (response.ok) {
          const data = await response.json();
          setRecommendation(data);
        } else {
          const error = await response.json();
          console.error('Calculation error:', error);
          setRecommendation(null);
        }
      } catch (error) {
        console.error('Request error:', error);
        setRecommendation(null);
      } finally {
        setLoading(false);
      }
    };

    // Debounce the calculation
    const timeoutId = setTimeout(calculateRecommendation, 300);
    return () => clearTimeout(timeoutId);
  }, [
    bankroll,
    riskTolerance,
    dailyCap,
    betType,
    probability,
    decimalOdds,
    confidence,
    legs,
    correlation,
    currentDailyExposure,
  ]);

  const handlePlaceBet = () => {
    if (recommendation && recommendation.action === 'BET') {
      const stakeAmount = recommendation.stakeSizes.standard;
      setCurrentDailyExposure(currentDailyExposure + stakeAmount);
    }
  };

  const resetDailyExposure = () => {
    setCurrentDailyExposure(0);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Bankroll & Parlay Optimizer
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Professional risk management tool for sports betting
          </p>
        </div>

        {/* Risk Dashboard */}
        <RiskDashboard
          bankroll={bankroll}
          dailyCap={dailyCap}
          currentDailyExposure={currentDailyExposure}
        />

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left Column - Inputs */}
          <div className="space-y-6">
            <BankrollInput
              bankroll={bankroll}
              setBankroll={setBankroll}
              riskTolerance={riskTolerance}
              setRiskTolerance={setRiskTolerance}
              dailyCap={dailyCap}
              setDailyCap={setDailyCap}
            />

            {/* Bet Type Selector */}
            <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setBetType('single')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    betType === 'single'
                      ? 'bg-blue-600 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  Single Bet
                </button>
                <button
                  onClick={() => setBetType('parlay')}
                  className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                    betType === 'parlay'
                      ? 'bg-blue-600 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  Parlay
                </button>
              </div>
            </div>

            {betType === 'single' ? (
              <BetInput
                probability={probability}
                setProbability={setProbability}
                decimalOdds={decimalOdds}
                setDecimalOdds={setDecimalOdds}
                confidence={confidence}
                setConfidence={setConfidence}
              />
            ) : (
              <ParlayBuilder
                legs={legs}
                setLegs={setLegs}
                correlation={correlation}
                setCorrelation={setCorrelation}
              />
            )}
          </div>

          {/* Right Column - Recommendation */}
          <div className="space-y-6">
            <RecommendationCard recommendation={recommendation} loading={loading} />

            {recommendation && recommendation.action === 'BET' && (
              <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 space-y-3">
                <button
                  onClick={handlePlaceBet}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-lg transition-colors"
                >
                  Record Bet (Track Exposure)
                </button>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
                  This will add the recommended stake to your daily exposure
                </p>
              </div>
            )}

            <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
              <button
                onClick={resetDailyExposure}
                className="w-full py-2 bg-zinc-200 hover:bg-zinc-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-zinc-900 dark:text-zinc-50 rounded-lg font-medium transition-colors"
              >
                Reset Daily Exposure
              </button>
            </div>
          </div>
        </div>

        {/* Info Section */}
        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
            How It Works
          </h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm text-blue-800 dark:text-blue-200">
            <div>
              <h4 className="font-medium mb-1">Expected Value (EV)</h4>
              <p>Calculates if a bet has positive expected returns. Only positive EV bets are recommended.</p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Kelly Criterion</h4>
              <p>Determines optimal bet sizing based on edge and bankroll to maximize long-term growth.</p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Bankroll Protection</h4>
              <p>Enforces daily exposure caps and per-bet limits based on payout multiples to prevent ruin.</p>
            </div>
            <div>
              <h4 className="font-medium mb-1">Parlay Penalties</h4>
              <p>Reduces stake sizes for high-payout parlays and blocks highly correlated legs (correlation &gt; 0.85).</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
