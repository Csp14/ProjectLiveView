'use client';

import React, { useState } from 'react';

interface CaptionOutputProps {
  captions: {
    short: string;
    engaging: string;
    emoji: string;
  };
}

export default function CaptionOutput({ captions }: CaptionOutputProps) {
  const [copiedCaption, setCopiedCaption] = useState<string | null>(null);

  const handleCopy = (caption: string, type: string) => {
    navigator.clipboard.writeText(caption).then(() => {
      setCopiedCaption(type);
      setTimeout(() => setCopiedCaption(null), 2000);
    });
  };

  const captionStyles = [
    { key: 'short', label: 'Short & Catchy', emoji: '✨' },
    { key: 'engaging', label: 'Engaging & Descriptive', emoji: '📝' },
    { key: 'emoji', label: 'Emoji-Friendly', emoji: '😊' },
  ];

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-6">
        Generated Captions
      </h2>

      <div className="space-y-4">
        {captionStyles.map((style) => (
          <div key={style.key} className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                {style.emoji} {style.label}
              </h3>
              <button
                onClick={() => handleCopy(captions[style.key as keyof typeof captions], style.key)}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg font-medium transition-colors"
              >
                {copiedCaption === style.key ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">
              {captions[style.key as keyof typeof captions]}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
        <p>💡 Tip: Choose the caption style that best fits your brand and content!</p>
      </div>
    </div>
  );
}