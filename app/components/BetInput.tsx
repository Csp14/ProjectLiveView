'use client';

import React from 'react';

interface BetInputProps {
  probability: number;
  setProbability: (value: number) => void;
  decimalOdds: number;
  setDecimalOdds: (value: number) => void;
  confidence: number;
  setConfidence: (value: number) => void;
}

export default function BetInput({
  probability,
  setProbability,
  decimalOdds,
  setDecimalOdds,
  confidence,
  setConfidence,
}: BetInputProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Single Bet
      </h2>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Win Probability (%)
        </label>
        <input
          type="number"
          value={probability * 100}
          onChange={(e) => setProbability(Number(e.target.value) / 100)}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="65"
          min="0"
          max="100"
          step="0.1"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Decimal Odds
        </label>
        <input
          type="number"
          value={decimalOdds}
          onChange={(e) => setDecimalOdds(Number(e.target.value))}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="1.85"
          min="1"
          step="0.01"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Confidence Score (0-1)
        </label>
        <input
          type="number"
          value={confidence}
          onChange={(e) => setConfidence(Number(e.target.value))}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="0.8"
          min="0"
          max="1"
          step="0.05"
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          How confident are you in your probability estimate? (1.0 = very confident)
        </p>
      </div>
    </div>
  );
}
