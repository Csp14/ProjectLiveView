'use client';

import React, { useState } from 'react';
import { VideoAnalysis, ViralClip } from '@/app/lib/viral-clip/types';
import ClipCard from './ClipCard';
import ClipExporter from './ClipExporter';

interface AnalysisResultsProps {
  analysis: VideoAnalysis;
  onReset: () => void;
}

type SortOption = 'viral' | 'hook' | 'timestamp' | 'marked';
type FilterOption = 'all' | 'marked' | 'unmarked';

export default function AnalysisResults({ analysis, onReset }: AnalysisResultsProps) {
  const [clips, setClips] = useState<ViralClip[]>(analysis.clips);
  const [sortBy, setSortBy] = useState<SortOption>('viral');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const handleClipUpdate = (updatedClip: ViralClip) => {
    setClips((prev) => prev.map((c) => (c.id === updatedClip.id ? updatedClip : c)));
  };

  const sortedAndFiltered = React.useMemo(() => {
    let result = [...clips];

    if (filterBy === 'marked') {
      result = result.filter((c) => c.marked);
    } else if (filterBy === 'unmarked') {
      result = result.filter((c) => !c.marked);
    }

    if (sortBy === 'viral') {
      result.sort((a, b) => b.viralScore - a.viralScore);
    } else if (sortBy === 'hook') {
      result.sort((a, b) => b.hookStrength - a.hookStrength);
    } else if (sortBy === 'timestamp') {
      result.sort((a, b) => a.startMs - b.startMs);
    } else if (sortBy === 'marked') {
      result.sort((a, b) => (a.marked === b.marked ? 0 : a.marked ? -1 : 1));
    }

    return result;
  }, [clips, sortBy, filterBy]);

  const paginatedClips = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return sortedAndFiltered.slice(start, end);
  }, [sortedAndFiltered, page, pageSize]);

  const totalPages = Math.ceil(sortedAndFiltered.length / pageSize);

  const markedCount = clips.filter((c) => c.marked).length;

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-3">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            🎬 Viral Clip Finder — Analysis & Editing Assistance
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400">
            Identify high-potential short-form clip moments for ethical transformation and commentary.
          </p>
        </div>

        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">{analysis.title}</h3>
            <p className="text-zinc-600 dark:text-zinc-400">
              Channel: {analysis.channel} • Duration: {Math.floor(analysis.durationMs / 60000)}m • Transcript: {analysis.transcriptLanguage}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-500">
              Found {analysis.clips.length} potential clips • {markedCount} marked for editing
            </p>
          </div>

          <button
            onClick={onReset}
            className="px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-600 font-medium transition-colors"
          >
            ← Analyze Another Video
          </button>
        </div>
      </div>

      <ClipExporter clips={clips} videoId={analysis.videoId} />

      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setPage(1);
              }}
              className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="viral">Viral Score (High to Low)</option>
              <option value="hook">Hook Strength</option>
              <option value="timestamp">Timestamp (Chronological)</option>
              <option value="marked">Marked First</option>
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
              Filter
            </label>
            <select
              value={filterBy}
              onChange={(e) => {
                setFilterBy(e.target.value as FilterOption);
                setPage(1);
              }}
              className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Clips ({clips.length})</option>
              <option value="marked">Marked Only ({markedCount})</option>
              <option value="unmarked">Unmarked Only ({clips.length - markedCount})</option>
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedClips.map((clip) => (
          <ClipCard key={clip.id} clip={clip} onUpdate={handleClipUpdate} />
        ))}
      </div>

      {sortedAndFiltered.length === 0 && (
        <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-8 text-center">
          <p className="text-zinc-600 dark:text-zinc-400">No clips match the current filter.</p>
        </div>
      )}

      {totalPages > 1 && sortedAndFiltered.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-600 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>

            <span className="text-zinc-700 dark:text-zinc-300 font-medium">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-600 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 text-xs text-blue-800 dark:text-blue-200">
        <p className="font-medium mb-1">📌 Fair Use Reminder</p>
        <p>
          This tool provides analysis and editing assistance. Creators are responsible for respecting
          copyright and ensuring transformative use under fair use guidelines.
        </p>
      </div>
    </div>
  );
}
