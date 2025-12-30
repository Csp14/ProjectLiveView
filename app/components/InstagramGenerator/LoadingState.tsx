'use client';

import React from 'react';

export default function LoadingState() {
  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 text-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            Analyzing your image...
          </h3>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm">
            This usually takes 3-5 seconds
          </p>
        </div>
        <div className="text-xs text-zinc-500 dark:text-zinc-500 space-y-1">
          <p>✅ Detecting objects and scenes</p>
          <p>✅ Analyzing colors and mood</p>
          <p>✅ Generating creative captions</p>
          <p>✅ Finding optimal hashtags</p>
        </div>
      </div>
    </div>
  );
}