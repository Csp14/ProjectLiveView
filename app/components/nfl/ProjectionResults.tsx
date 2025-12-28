'use client';

import React from 'react';
import { PlayerProjection } from '@/app/lib/nfl/types';

interface ProjectionResultsProps {
  projection: PlayerProjection | null;
  loading: boolean;
}

export default function ProjectionResults({ projection, loading }: ProjectionResultsProps) {
  if (loading) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (!projection) {
    return (
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <p className="text-zinc-500 dark:text-zinc-400 text-center py-8">
          Enter player details to see performance projection
        </p>
      </div>
    );
  }

  const { player, distribution, adjustedMedian, adjustedFloor, adjustedCeiling, explanation, confidenceNote } = projection;

  const volatilityColor = {
    LOW: 'text-green-700 dark:text-green-300',
    MEDIUM: 'text-yellow-700 dark:text-yellow-300',
    HIGH: 'text-red-700 dark:text-red-300',
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {player.name}
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {player.position} vs {player.opponent}
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
              {adjustedMedian.toFixed(1)}
            </div>
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              Median Fantasy Points
            </div>
          </div>
        </div>

        {/* Game Context Badge */}
        <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-950 text-blue-800 dark:text-blue-200">
          {player.gameContext.charAt(0).toUpperCase() + player.gameContext.slice(1)} • {player.projectedTeamPoints} projected team points
        </div>
      </div>

      {/* Projection Ranges */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
          Outcome Ranges
        </h3>

        <div className="space-y-4">
          {/* Floor */}
          <div className="flex justify-between items-center p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <div>
              <span className="text-sm font-medium text-red-900 dark:text-red-100">
                Floor (25th percentile)
              </span>
              <p className="text-xs text-red-700 dark:text-red-300">
                Worst-case scenario
              </p>
            </div>
            <span className="text-2xl font-bold text-red-900 dark:text-red-100">
              {adjustedFloor.toFixed(1)}
            </span>
          </div>

          {/* Median */}
          <div className="flex justify-between items-center p-3 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div>
              <span className="text-sm font-medium text-blue-900 dark:text-blue-100">
                Median (50th percentile)
              </span>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Expected outcome
              </p>
            </div>
            <span className="text-2xl font-bold text-blue-900 dark:text-blue-100">
              {adjustedMedian.toFixed(1)}
            </span>
          </div>

          {/* Ceiling */}
          <div className="flex justify-between items-center p-3 bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-lg">
            <div>
              <span className="text-sm font-medium text-green-900 dark:text-green-100">
                Ceiling (75th percentile)
              </span>
              <p className="text-xs text-green-700 dark:text-green-300">
                Things go well
              </p>
            </div>
            <span className="text-2xl font-bold text-green-900 dark:text-green-100">
              {adjustedCeiling.toFixed(1)}
            </span>
          </div>

          {/* Boom */}
          <div className="flex justify-between items-center p-3 bg-purple-50 dark:bg-purple-950 border border-purple-200 dark:border-purple-800 rounded-lg">
            <div>
              <span className="text-sm font-medium text-purple-900 dark:text-purple-100">
                Boom (90th percentile)
              </span>
              <p className="text-xs text-purple-700 dark:text-purple-300">
                Exceptional game
              </p>
            </div>
            <span className="text-2xl font-bold text-purple-900 dark:text-purple-100">
              {distribution.boom.toFixed(1)}
            </span>
          </div>
        </div>
      </div>

      {/* Risk Metrics */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
          Risk Assessment
        </h3>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Bust Probability
            </div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {(distribution.bustProbability * 100).toFixed(0)}%
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Below expectation
            </p>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Boom Probability
            </div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {(distribution.boomProbability * 100).toFixed(0)}%
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Exceptional outcome
            </p>
          </div>

          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 col-span-2">
            <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
              Volatility
            </div>
            <div className={`text-2xl font-bold ${volatilityColor[distribution.volatility]}`}>
              {distribution.volatility}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              Outcome consistency: {distribution.volatilityScore.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Baseline Stats */}
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
          Baseline Projection
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {player.position === 'QB' && (
            <>
              <StatBox label="Pass Yards" value={projection.baseline.passingYards} />
              <StatBox label="Pass TDs" value={projection.baseline.passingTDs?.toFixed(1)} />
              <StatBox label="Rush Yards" value={projection.baseline.rushingYards} />
              <StatBox label="Rush TDs" value={projection.baseline.rushingTDs?.toFixed(1)} />
            </>
          )}
          
          {player.position === 'RB' && (
            <>
              <StatBox label="Carries" value={projection.baseline.carries} />
              <StatBox label="Rush Yards" value={projection.baseline.rushingYards} />
              <StatBox label="Receptions" value={projection.baseline.receptions} />
              <StatBox label="Rec Yards" value={projection.baseline.receivingYards} />
            </>
          )}
          
          {(player.position === 'WR' || player.position === 'TE') && (
            <>
              <StatBox label="Targets" value={projection.baseline.targets} />
              <StatBox label="Receptions" value={projection.baseline.receptions} />
              <StatBox label="Rec Yards" value={projection.baseline.receivingYards} />
              <StatBox label="TDs" value={projection.baseline.receivingTDs?.toFixed(1)} />
            </>
          )}
        </div>
      </div>

      {/* Explanation */}
      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
          Analysis
        </h3>
        <p className="text-sm text-blue-800 dark:text-blue-200 mb-4">
          {explanation}
        </p>
        <p className="text-xs text-blue-700 dark:text-blue-300 italic">
          {confidenceNote}
        </p>
      </div>

      {/* Disclaimer */}
      <div className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg p-4">
        <p className="text-xs text-zinc-600 dark:text-zinc-400">
          <strong>Disclaimer:</strong> These projections are analytical estimates based on the inputs provided. 
          Actual performance may vary significantly. This tool is for informational purposes only and does not 
          constitute betting advice or guarantee any outcomes.
        </p>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: number | string | undefined }) {
  return (
    <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-3">
      <div className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
        {label}
      </div>
      <div className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
        {value !== undefined ? value : 'N/A'}
      </div>
    </div>
  );
}
