'use client';

import React from 'react';
import { formatStake, formatPercentage } from '../lib/utils';

interface RiskDashboardProps {
  bankroll: number;
  dailyCap: number;
  currentDailyExposure: number;
}

export default function RiskDashboard({
  bankroll,
  dailyCap,
  currentDailyExposure,
}: RiskDashboardProps) {
  const dailyCapAmount = bankroll * dailyCap;
  const availableExposure = Math.max(0, dailyCapAmount - currentDailyExposure);
  const usagePercent = (currentDailyExposure / dailyCapAmount) * 100;

  const getUsageColor = () => {
    if (usagePercent >= 90) return 'text-red-600 dark:text-red-400';
    if (usagePercent >= 70) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-green-600 dark:text-green-400';
  };

  const getProgressColor = () => {
    if (usagePercent >= 90) return 'bg-red-600';
    if (usagePercent >= 70) return 'bg-yellow-600';
    return 'bg-green-600';
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Bankroll Status
      </h2>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
            Total Bankroll
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatStake(bankroll)}
          </div>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
            Daily Cap ({formatPercentage(dailyCap)})
          </div>
          <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {formatStake(dailyCapAmount)}
          </div>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
          <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
            Available Today
          </div>
          <div className={`text-2xl font-bold ${getUsageColor()}`}>
            {formatStake(availableExposure)}
          </div>
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Daily Exposure
          </span>
          <span className={`text-sm font-bold ${getUsageColor()}`}>
            {usagePercent.toFixed(1)}% used
          </span>
        </div>
        <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-4 overflow-hidden">
          <div
            className={`h-full ${getProgressColor()} transition-all duration-300`}
            style={{ width: `${Math.min(usagePercent, 100)}%` }}
          ></div>
        </div>
        <div className="flex justify-between items-center mt-1 text-xs text-zinc-500 dark:text-zinc-400">
          <span>{formatStake(currentDailyExposure)}</span>
          <span>{formatStake(dailyCapAmount)}</span>
        </div>
      </div>

      {usagePercent >= 90 && (
        <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-3">
          <p className="text-sm text-red-800 dark:text-red-200 font-medium">
            ⚠️ Warning: Daily exposure limit nearly reached. Consider skipping additional bets today.
          </p>
        </div>
      )}

      {usagePercent >= 70 && usagePercent < 90 && (
        <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3">
          <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">
            ⚠️ Caution: Approaching daily exposure limit. Be selective with remaining bets.
          </p>
        </div>
      )}
    </div>
  );
}
