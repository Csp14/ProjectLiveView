'use client';

import React from 'react';

interface BankrollInputProps {
  bankroll: number;
  setBankroll: (value: number) => void;
  riskTolerance: 'low' | 'medium' | 'high';
  setRiskTolerance: (value: 'low' | 'medium' | 'high') => void;
  dailyCap: number;
  setDailyCap: (value: number) => void;
}

export default function BankrollInput({
  bankroll,
  setBankroll,
  riskTolerance,
  setRiskTolerance,
  dailyCap,
  setDailyCap,
}: BankrollInputProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Bankroll Settings
      </h2>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Total Bankroll ($)
        </label>
        <input
          type="number"
          value={bankroll}
          onChange={(e) => setBankroll(Number(e.target.value))}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="10000"
          min="0"
          step="100"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Risk Tolerance
        </label>
        <select
          value={riskTolerance}
          onChange={(e) => setRiskTolerance(e.target.value as 'low' | 'medium' | 'high')}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="low">Low (25% Kelly)</option>
          <option value="medium">Medium (50% Kelly)</option>
          <option value="high">High (75% Kelly)</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Daily Exposure Cap (%)
        </label>
        <input
          type="number"
          value={dailyCap * 100}
          onChange={(e) => setDailyCap(Number(e.target.value) / 100)}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="3"
          min="0"
          max="100"
          step="0.5"
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Maximum percentage of bankroll to risk daily (recommended: 3%)
        </p>
      </div>
    </div>
  );
}
