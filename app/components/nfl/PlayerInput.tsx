'use client';

import React from 'react';
import { PlayerInput as PlayerInputType, Position, GameContext } from '@/app/lib/nfl/types';

interface PlayerInputProps {
  input: PlayerInputType;
  setInput: (input: PlayerInputType) => void;
}

export default function PlayerInput({ input, setInput }: PlayerInputProps) {
  const updateField = <K extends keyof PlayerInputType>(field: K, value: PlayerInputType[K]) => {
    setInput({ ...input, [field]: value });
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
      <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
        Player Information
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Player Name
          </label>
          <input
            type="text"
            value={input.name}
            onChange={(e) => updateField('name', e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Justin Jefferson"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Position
          </label>
          <select
            value={input.position}
            onChange={(e) => updateField('position', e.target.value as Position)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="QB">Quarterback (QB)</option>
            <option value="RB">Running Back (RB)</option>
            <option value="WR">Wide Receiver (WR)</option>
            <option value="TE">Tight End (TE)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Opponent Team
          </label>
          <input
            type="text"
            value={input.opponent}
            onChange={(e) => updateField('opponent', e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Packers"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Game Context
          </label>
          <select
            value={input.gameContext}
            onChange={(e) => updateField('gameContext', e.target.value as GameContext)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="favored">Favored (expected to win)</option>
            <option value="neutral">Neutral (even matchup)</option>
            <option value="underdog">Underdog (expected to lose)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Projected Team Points
        </label>
        <input
          type="number"
          value={input.projectedTeamPoints}
          onChange={(e) => updateField('projectedTeamPoints', Number(e.target.value))}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="24"
          min="0"
          max="60"
          step="0.5"
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Expected total points for player&apos;s team (0-60)
        </p>
      </div>

      <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50 pt-2">
        Usage Metrics
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Snap Percentage (%)
          </label>
          <input
            type="number"
            value={input.snapPercentage}
            onChange={(e) => updateField('snapPercentage', Number(e.target.value))}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="75"
            min="0"
            max="100"
            step="1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            {input.position === 'RB' ? 'Carry Share (%)' : 'Target Share (%)'}
          </label>
          <input
            type="number"
            value={input.targetShareOrCarryShare}
            onChange={(e) => updateField('targetShareOrCarryShare', Number(e.target.value))}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="25"
            min="0"
            max="100"
            step="1"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Red Zone Usage (%)
          </label>
          <input
            type="number"
            value={input.redZoneUsage}
            onChange={(e) => updateField('redZoneUsage', Number(e.target.value))}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="60"
            min="0"
            max="100"
            step="1"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
          Confidence Level (0-1)
        </label>
        <input
          type="number"
          value={input.confidence}
          onChange={(e) => updateField('confidence', Number(e.target.value))}
          className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          placeholder="0.75"
          min="0"
          max="1"
          step="0.05"
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          How confident are you in the accuracy of these inputs? (1.0 = very confident)
        </p>
      </div>

      <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-50 pt-2">
        Advanced (Optional)
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Defensive Matchup Rating (1-10)
          </label>
          <input
            type="number"
            value={input.defensiveMatchupRating || ''}
            onChange={(e) => updateField('defensiveMatchupRating', e.target.value ? Number(e.target.value) : undefined)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="5 (optional)"
            min="1"
            max="10"
            step="1"
          />
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            10 = worst defense (best matchup), 1 = best defense (worst matchup)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Coverage Type
          </label>
          <select
            value={input.coverageType || 'mixed'}
            onChange={(e) => updateField('coverageType', e.target.value as 'zone' | 'man' | 'mixed')}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="mixed">Mixed (default)</option>
            <option value="zone">Primarily Zone</option>
            <option value="man">Primarily Man</option>
          </select>
        </div>
      </div>
    </div>
  );
}
