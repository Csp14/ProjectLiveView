'use client';

import React, { useState } from 'react';
import { ViralClip } from '@/app/lib/viral-clip/types';
import { formatMsTimestamp } from '@/app/lib/viral-clip/youtube_utils';

interface ClipCardProps {
  clip: ViralClip;
  onUpdate: (clip: ViralClip) => void;
}

export default function ClipCard({ clip, onUpdate }: ClipCardProps) {
  const [notesVisible, setNotesVisible] = useState(false);
  const [noteText, setNoteText] = useState(clip.notes);
  const [copySuccess, setCopySuccess] = useState(false);

  const handleToggleMark = () => {
    onUpdate({ ...clip, marked: !clip.marked });
  };

  const handleNotesChange = (value: string) => {
    setNoteText(value);
    onUpdate({ ...clip, notes: value });
  };

  const handleCopyTimestamp = async () => {
    const timestamp = `${formatMsTimestamp(clip.startMs)} → ${formatMsTimestamp(clip.endMs)}`;
    await navigator.clipboard.writeText(timestamp);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600 dark:text-green-400';
    if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 75) return 'bg-green-100 dark:bg-green-950 border-green-300 dark:border-green-800';
    if (score >= 50) return 'bg-yellow-100 dark:bg-yellow-950 border-yellow-300 dark:border-yellow-800';
    return 'bg-red-100 dark:bg-red-950 border-red-300 dark:border-red-800';
  };

  const renderProgressBar = (value: number, label: string) => {
    const percentage = Math.min(100, Math.max(0, value));
    const bars = Math.round(percentage / 20);

    return (
      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-600 dark:text-zinc-400 w-24">{label}</span>
        <div className="flex gap-0.5">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={`w-6 h-3 rounded-sm ${
                i < bars
                  ? 'bg-blue-600 dark:bg-blue-500'
                  : 'bg-zinc-200 dark:bg-zinc-700'
              }`}
            />
          ))}
        </div>
        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
          {percentage}%
        </span>
      </div>
    );
  };

  return (
    <div
      className={`bg-white dark:bg-zinc-900 rounded-lg border-2 p-4 space-y-3 transition-colors ${
        clip.marked
          ? 'border-blue-400 dark:border-blue-600'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-700 dark:text-zinc-300">
            {formatMsTimestamp(clip.startMs)} → {formatMsTimestamp(clip.endMs)}
          </span>
          <button
            onClick={handleCopyTimestamp}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
            title="Copy timestamp"
          >
            {copySuccess ? '✓ Copied' : '📋'}
          </button>
        </div>

        <div
          className={`text-2xl font-bold px-3 py-1 rounded-lg border ${getScoreBgColor(
            clip.viralScore
          )} ${getScoreColor(clip.viralScore)}`}
        >
          {clip.viralScore}
        </div>
      </div>

      <div className="space-y-2">
        {renderProgressBar(clip.hookStrength, 'Hook Strength')}
        {renderProgressBar(clip.retentionLikelihood, 'Retention')}
        {renderProgressBar(clip.editPotentialScore, 'Edit Potential')}
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-800 rounded p-3">
        <p className="text-sm italic text-zinc-700 dark:text-zinc-300">{clip.hookPreview}</p>
      </div>

      <div>
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
          Why This Works:
        </h4>
        <ul className="text-xs text-zinc-600 dark:text-zinc-400 space-y-0.5 list-disc list-inside">
          {clip.reasonWorks.split('.').filter(Boolean).map((reason, i) => (
            <li key={i}>{reason.trim()}</li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          Suggested Caption:
        </h4>
        <p className="text-sm text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded p-2">
          {clip.suggestedCaption}
        </p>
      </div>

      <div>
        <h4 className="text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          Suggested Title:
        </h4>
        <p className="text-sm text-zinc-800 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded p-2">
          {clip.suggestedTitle}
        </p>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={handleToggleMark}
          className={`flex-1 py-2 px-4 rounded-lg font-medium text-sm transition-colors ${
            clip.marked
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600'
          }`}
        >
          {clip.marked ? '✓ Marked for Editing' : 'Mark for Editing'}
        </button>

        <button
          onClick={() => setNotesVisible(!notesVisible)}
          className="px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600 font-medium text-sm transition-colors"
        >
          {notesVisible ? 'Hide Notes' : 'Add Notes'}
        </button>
      </div>

      {notesVisible && (
        <div>
          <textarea
            value={noteText}
            onChange={(e) => handleNotesChange(e.target.value)}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Add your notes here..."
            rows={3}
          />
        </div>
      )}
    </div>
  );
}
