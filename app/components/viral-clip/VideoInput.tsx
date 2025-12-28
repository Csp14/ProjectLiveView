'use client';

import React, { useState } from 'react';
import { AnalysisRequest, TargetPlatform, ContentStyle } from '@/app/lib/viral-clip/types';
import { extractVideoId } from '@/app/lib/viral-clip/youtube_utils';

interface VideoInputProps {
  onAnalyze: (req: AnalysisRequest) => void;
  loading: boolean;
  error: string | null;
}

export default function VideoInput({ onAnalyze, loading, error }: VideoInputProps) {
  const [videoUrl, setVideoUrl] = useState('');
  const [targetPlatform, setTargetPlatform] = useState<TargetPlatform>('TikTok');
  const [clipLength, setClipLength] = useState(30000);
  const [contentStyle, setContentStyle] = useState<ContentStyle>('Informational');
  const [keywords, setKeywords] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = () => {
    const raw = videoUrl.trim();
    if (!raw) return;

    try {
      extractVideoId(raw);
      setLocalError(null);
    } catch {
      setLocalError('Invalid YouTube URL or video ID');
      return;
    }

    const req: AnalysisRequest = {
      videoId: raw,
      targetPlatform,
      clipLengthMs: clipLength,
      contentStyle,
      keywords: keywords.trim()
        ? keywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
        : undefined,
    };

    onAnalyze(req);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          🎬 Viral Clip Finder
        </h2>
        <p className="text-zinc-600 dark:text-zinc-400 mt-1">
          Analysis & Editing Assistance: Identify high-potential short-form clip moments for ethical transformation and commentary.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            YouTube Video URL or ID
          </label>
          <input
            type="text"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ or dQw4w9WgXcQ"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Target Platform
          </label>
          <div className="flex gap-2">
            {(['TikTok', 'Shorts', 'Reels'] as const).map((platform) => (
              <button
                key={platform}
                onClick={() => setTargetPlatform(platform)}
                disabled={loading}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  targetPlatform === platform
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {platform}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Clip Length
          </label>
          <select
            value={clipLength}
            onChange={(e) => setClipLength(Number(e.target.value))}
            disabled={loading}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={15000}>15s</option>
            <option value={30000}>30s</option>
            <option value={45000}>45s</option>
            <option value={60000}>60s</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Content Style
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {(['Story', 'Funny', 'Shock', 'Informational', 'Debate'] as const).map((style) => (
              <button
                key={style}
                onClick={() => setContentStyle(style)}
                disabled={loading}
                className={`py-2 px-3 rounded-lg font-medium text-sm transition-colors ${
                  contentStyle === style
                    ? 'bg-purple-600 text-white'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {style}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
            Keywords (optional)
          </label>
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            className="w-full px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., surprise, reveal, secret (comma-separated)"
            disabled={loading}
          />
        </div>

        {(error || localError) && (
          <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-800 dark:text-red-200 text-sm">{error || localError}</p>
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading || !videoUrl.trim()}
          className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 dark:disabled:bg-zinc-700 text-white rounded-lg font-bold text-lg transition-colors disabled:cursor-not-allowed"
        >
          {loading ? 'Analyzing Video...' : 'Analyze Video'}
        </button>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4 text-xs text-zinc-600 dark:text-zinc-400">
        <p className="font-medium mb-1">ℹ️ Ethical Tool Usage</p>
        <p>
          This tool is for creator analysis and editing workflows. Creators are responsible for respecting copyright and fair use.
          Analysis requires videos with available captions or transcripts.
        </p>
      </div>
    </div>
  );
}
