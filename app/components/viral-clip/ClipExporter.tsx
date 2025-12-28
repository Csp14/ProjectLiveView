'use client';

import React from 'react';
import { ViralClip } from '@/app/lib/viral-clip/types';
import { formatMsTimestamp } from '@/app/lib/viral-clip/youtube_utils';

interface ClipExporterProps {
  clips: ViralClip[];
  videoId: string;
}

export default function ClipExporter({ clips, videoId }: ClipExporterProps) {
  const downloadFile = (content: string, mime: string, filename: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    const header = ['start', 'end', 'viralScore', 'hookPreview', 'suggestedCaption', 'suggestedTitle'];
    const rows = clips.map((c) => [
      formatMsTimestamp(c.startMs),
      formatMsTimestamp(c.endMs),
      String(c.viralScore),
      escapeCsv(c.hookPreview),
      escapeCsv(c.suggestedCaption),
      escapeCsv(c.suggestedTitle),
    ]);

    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadFile(csv, 'text/csv;charset=utf-8', `viral-clips-${videoId}.csv`);
  };

  const exportJson = () => {
    downloadFile(JSON.stringify(clips, null, 2), 'application/json', `viral-clips-${videoId}.json`);
  };

  const copyAllTimestamps = async () => {
    const text = clips
      .map((c) => `${formatMsTimestamp(c.startMs)} → ${formatMsTimestamp(c.endMs)}`)
      .join('\n');
    await navigator.clipboard.writeText(text);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="flex flex-col md:flex-row gap-2">
        <button
          onClick={exportCsv}
          className="flex-1 py-2 px-4 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-600 font-medium transition-colors"
        >
          ⬇ Export CSV
        </button>
        <button
          onClick={exportJson}
          className="flex-1 py-2 px-4 rounded-lg bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-50 hover:bg-zinc-300 dark:hover:bg-zinc-600 font-medium transition-colors"
        >
          ⬇ Export JSON
        </button>
        <button
          onClick={copyAllTimestamps}
          className="flex-1 py-2 px-4 rounded-lg bg-blue-600 text-white hover:bg-blue-700 font-medium transition-colors"
        >
          📋 Copy Timestamps
        </button>
      </div>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2">
        Exports include timestamps and scoring for editing workflows.
      </p>
    </div>
  );
}

function escapeCsv(value: string): string {
  const escaped = value.replace(/"/g, '""');
  return `"${escaped}"`;
}
