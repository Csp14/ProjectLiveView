'use client';

import React from 'react';
import { BetLeg } from '../lib/types';

interface ParlayBuilderProps {
  legs: BetLeg[];
  setLegs: (legs: BetLeg[]) => void;
  correlation: number;
  setCorrelation: (value: number) => void;
}

export default function ParlayBuilder({
  legs,
  setLegs,
  correlation,
  setCorrelation,
}: ParlayBuilderProps) {
  const addLeg = () => {
    setLegs([...legs, { probability: 0.5, decimalOdds: 2.0, confidence: 0.8 }]);
  };

  const removeLeg = (index: number) => {
    setLegs(legs.filter((_, i) => i !== index));
  };

  const updateLeg = (index: number, field: keyof BetLeg, value: number) => {
    const newLegs = [...legs];
    newLegs[index] = { ...newLegs[index], [field]: value };
    setLegs(newLegs);
  };

  const combinedProb = legs.reduce((p, leg) => p * leg.probability, 1);
  const combinedOdds = legs.reduce((o, leg) => o * leg.decimalOdds, 1);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Parlay Builder
        </h2>
        <button
          onClick={addLeg}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors"
        >
          + Add Leg
        </button>
      </div>

      {legs.length === 0 && (
        <p className="text-zinc-500 dark:text-zinc-400 text-sm">
          Click &quot;Add Leg&quot; to start building your parlay
        </p>
      )}

      {legs.map((leg, index) => (
        <div
          key={index}
          className="border border-zinc-200 dark:border-zinc-700 rounded-lg p-4 space-y-3"
        >
          <div className="flex justify-between items-center">
            <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
              Leg {index + 1}
            </h3>
            <button
              onClick={() => removeLeg(index)}
              className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
            >
              Remove
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Win Prob (%)
              </label>
              <input
                type="number"
                value={leg.probability * 100}
                onChange={(e) => updateLeg(index, 'probability', Number(e.target.value) / 100)}
                className="w-full px-3 py-1.5 text-sm border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                max="100"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Odds
              </label>
              <input
                type="number"
                value={leg.decimalOdds}
                onChange={(e) => updateLeg(index, 'decimalOdds', Number(e.target.value))}
                className="w-full px-3 py-1.5 text-sm border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="1"
                step="0.01"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Confidence
              </label>
              <input
                type="number"
                value={leg.confidence}
                onChange={(e) => updateLeg(index, 'confidence', Number(e.target.value))}
                className="w-full px-3 py-1.5 text-sm border border-zinc-300 dark:border-zinc-700 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0"
                max="1"
                step="0.05"
              />
            </div>
          </div>
        </div>
      ))}

      {legs.length > 1 && (
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Correlation Score (0-1)
          </label>
          <input
            type="number"
            value={correlation}
            onChange={(e) => setCorrelation(Number(e.target.value))}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="0"
            min="0"
            max="1"
            step="0.05"
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            How correlated are these bets? (0 = independent, 0.6+ = penalized, 0.85+ = blocked)
          </p>
        </div>
      )}

      {legs.length > 0 && (
        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
            Parlay Summary
          </h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="text-blue-700 dark:text-blue-300">Combined Win Prob:</span>
              <span className="ml-2 font-medium text-blue-900 dark:text-blue-100">
                {(combinedProb * 100).toFixed(2)}%
              </span>
            </div>
            <div>
              <span className="text-blue-700 dark:text-blue-300">Combined Odds:</span>
              <span className="ml-2 font-medium text-blue-900 dark:text-blue-100">
                {combinedOdds.toFixed(2)}x
              </span>
            </div>
            <div>
              <span className="text-blue-700 dark:text-blue-300">Number of Legs:</span>
              <span className="ml-2 font-medium text-blue-900 dark:text-blue-100">
                {legs.length}
              </span>
            </div>
            <div>
              <span className="text-blue-700 dark:text-blue-300">Payout Multiple:</span>
              <span className="ml-2 font-medium text-blue-900 dark:text-blue-100">
                {combinedOdds.toFixed(2)}x
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
