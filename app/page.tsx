'use client';

import React, { useState, useEffect } from 'react';
import BankrollInput from './components/BankrollInput';
import BetInput from './components/BetInput';
import ParlayBuilder from './components/ParlayBuilder';
import RecommendationCard from './components/RecommendationCard';
import RiskDashboard from './components/RiskDashboard';
import PlayerInput from './components/nfl/PlayerInput';
import ProjectionResults from './components/nfl/ProjectionResults';
import ViralClipFinder from './components/ViralClipFinder';
import { BetLeg, Recommendation } from './lib/types';
import { PlayerInput as PlayerInputType, PlayerProjection } from './lib/nfl/types';
import { analyzePlayerPerformance, validatePlayerInput } from './lib/nfl/player_analyzer';

type AppMode = 'bankroll' | 'nfl' | 'clip-finder';

export default function Home() {
  // App mode state
  const [appMode, setAppMode] = useState<AppMode>('bankroll');

  // Bankroll state
  const [bankroll, setBankroll] = useState<number>(10000);
  const [riskTolerance, setRiskTolerance] = useState<'low' | 'medium' | 'high'>('medium');
  const [dailyCap, setDailyCap] = useState<number>(0.03);
  const [currentDailyExposure, setCurrentDailyExposure] = useState<number>(0);

  // Bet type
  const [betType, setBetType] = useState<'single' | 'parlay'>('single');

  // NFL state
  const [playerInput, setPlayerInput] = useState<PlayerInputType>({
    name: '',
    position: 'WR',
    opponent: '',
    gameContext: 'neutral',
    projectedTeamPoints: 24,
    snapPercentage: 75,
    targetShareOrCarryShare: 25,
    redZoneUsage: 50,
    confidence: 0.75,
  });
  const [playerProjection, setPlayerProjection] = useState<PlayerProjection | null>(null);
  const [nflLoading, setNflLoading] = useState<boolean>(false);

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
      if (appMode !== 'bankroll') return;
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
    appMode,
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

  // NFL player analysis effect
  useEffect(() => {
    const calculateProjection = () => {
      // Only calculate if in NFL mode
      if (appMode !== 'nfl') return;

      // Validate inputs
      const validation = validatePlayerInput(playerInput);
      if (!validation.valid) {
        setPlayerProjection(null);
        return;
      }

      setNflLoading(true);

      try {
        const projection = analyzePlayerPerformance(playerInput);
        setPlayerProjection(projection);
      } catch (error) {
        console.error('NFL projection error:', error);
        setPlayerProjection(null);
      } finally {
        setNflLoading(false);
      }
    };

    // Debounce the calculation
    const timeoutId = setTimeout(calculateProjection, 300);
    return () => clearTimeout(timeoutId);
  }, [appMode, playerInput]);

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
            Sports Analytics Suite
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Professional tools for betting optimization and player analysis
          </p>
        </div>

        {/* Mode Selector */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex flex-col md:flex-row gap-2">
            <button
              onClick={() => setAppMode('bankroll')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors ${
                appMode === 'bankroll'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              💰 Bankroll Optimizer
            </button>
            <button
              onClick={() => setAppMode('nfl')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors ${
                appMode === 'nfl'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              🏈 NFL Player Analysis
            </button>
            <button
              onClick={() => setAppMode('clip-finder')}
              className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-colors ${
                appMode === 'clip-finder'
                  ? 'bg-blue-600 text-white'
                  : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
              }`}
            >
              🎬 Viral Clip Finder
            </button>
          </div>
        </div>

        {/* Conditional Content Based on Mode */}
        {appMode === 'clip-finder' ? (
          <>
            {/* Viral Clip Finder Mode */}
            <ViralClipFinder />

            {/* Clip Finder Info Section */}
            <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-green-900 dark:text-green-100 mb-3">
                About Viral Clip Finder
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-green-800 dark:text-green-200">
                <div>
                  <h4 className="font-medium mb-1">Content Analysis</h4>
                  <p>Analyzes YouTube transcripts to identify high-potential moments for short-form content creation.</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Platform Optimization</h4>
                  <p>Tailors scoring for TikTok, YouTube Shorts, or Instagram Reels based on each platform&apos;s characteristics.</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Editing Assistance</h4>
                  <p>Provides timestamps, captions, and scoring to streamline your editing workflow.</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Fair Use Tool</h4>
                  <p>This is an analysis tool for ethical transformation and commentary. Creators are responsible for respecting copyright.</p>
                </div>
              </div>
            </div>
          </>
        ) : appMode === 'bankroll' ? (
          <>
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

            {/* Bankroll Info Section */}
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
          </>
        ) : (
          <>
            {/* NFL Analysis Mode */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Left Column - Player Input */}
              <div>
                <PlayerInput input={playerInput} setInput={setPlayerInput} />
              </div>

              {/* Right Column - Projection Results */}
              <div>
                <ProjectionResults projection={playerProjection} loading={nflLoading} />
              </div>
            </div>

            {/* NFL Info Section */}
            <div className="bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-3">
                About NFL Player Analysis
              </h3>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-purple-800 dark:text-purple-200">
                <div>
                  <h4 className="font-medium mb-1">Outcome Distributions</h4>
                  <p>Shows realistic performance ranges (floor, median, ceiling, boom) instead of single-point predictions.</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Volatility Assessment</h4>
                  <p>Evaluates boom/bust probabilities based on usage patterns and position characteristics.</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Context Adjustments</h4>
                  <p>Applies game script, matchup, and usage factors to refine baseline projections.</p>
                </div>
                <div>
                  <h4 className="font-medium mb-1">Analytical, Not Predictive</h4>
                  <p>This tool provides analysis of likely outcomes, not guaranteed predictions. For informational purposes only.</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
