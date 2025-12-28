'use client';

import React from 'react';
import { Recommendation } from '../lib/types';
import { formatStake, formatPercentage } from '../lib/utils';

interface RecommendationCardProps {
  recommendation: Recommendation | null;
  loading: boolean;
}

export default function RecommendationCard({
  recommendation,
  loading,
}: RecommendationCardProps) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!recommendation) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <p className="text-zinc-500 dark:text-zinc-400 text-center py-8">
          Enter bet details to see recommendation
        </p>
      </div>
    );
  }

  const actionColors = {
    BET: 'bg-green-100 dark:bg-green-950 border-green-300 dark:border-green-700 text-green-900 dark:text-green-100',
    REDUCE: 'bg-yellow-100 dark:bg-yellow-950 border-yellow-300 dark:border-yellow-700 text-yellow-900 dark:text-yellow-100',
    SKIP: 'bg-red-100 dark:bg-red-950 border-red-300 dark:border-red-700 text-red-900 dark:text-red-100',
  };

  const riskColors = {
    LOW: 'text-green-700 dark:text-green-300',
    MODERATE: 'text-yellow-700 dark:text-yellow-300',
    HIGH: 'text-red-700 dark:text-red-300',
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
          Recommendation
        </h2>
        <span className={`px-4 py-2 rounded-lg font-bold text-lg border-2 ${actionColors[recommendation.action]}`}>
          {recommendation.action}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Analysis
          </h3>
          <p className="text-zinc-900 dark:text-zinc-50">
            {recommendation.reason}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-3">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Expected Value
            </div>
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {formatPercentage(recommendation.ev)}
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-3">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Payout Multiple
            </div>
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {recommendation.payoutMultiple.toFixed(2)}x
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-3">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Kelly Fraction
            </div>
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {formatPercentage(recommendation.effectiveKelly)}
            </div>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-3">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Risk Level
            </div>
            <div className={`text-lg font-semibold ${riskColors[recommendation.riskLevel]}`}>
              {recommendation.riskLevel}
            </div>
          </div>
        </div>

        {recommendation.action !== 'SKIP' && (
          <div>
            <h3 className="text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
              Recommended Stake Sizes
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
                <span className="text-sm font-medium text-green-900 dark:text-green-100">
                  Conservative (0.5x)
                </span>
                <span className="text-lg font-bold text-green-900 dark:text-green-100">
                  {formatStake(recommendation.stakeSizes.conservative)}
                </span>
              </div>

              <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
                <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  Standard (1.0x)
                </span>
                <span className="text-lg font-bold text-blue-900 dark:text-blue-100">
                  {formatStake(recommendation.stakeSizes.standard)}
                </span>
              </div>

              <div className="flex justify-between items-center p-3 bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800 rounded-lg">
                <span className="text-sm font-medium text-orange-900 dark:text-orange-100">
                  Aggressive (1.5x)
                </span>
                <span className="text-lg font-bold text-orange-900 dark:text-orange-100">
                  {formatStake(recommendation.stakeSizes.aggressive)}
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h3 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
            Plain English Explanation
          </h3>
          <p className="text-sm text-blue-800 dark:text-blue-200">
            {recommendation.explanation}
          </p>
        </div>
      </div>
    </div>
  );
}
