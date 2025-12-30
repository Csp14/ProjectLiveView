'use client';

import React, { useState } from 'react';

interface HashtagOutputProps {
  hashtags: {
    high_volume: string[];
    medium: string[];
    niche: string[];
  };
}

export default function HashtagOutput({ hashtags }: HashtagOutputProps) {
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedCategory, setCopiedCategory] = useState<string | null>(null);

  const allHashtags = [
    ...hashtags.high_volume,
    ...hashtags.medium,
    ...hashtags.niche
  ].join(' ');

  const handleCopyAll = () => {
    navigator.clipboard.writeText(allHashtags).then(() => {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 2000);
    });
  };

  const handleCopyCategory = (category: string, hashtags: string[]) => {
    navigator.clipboard.writeText(hashtags.join(' ')).then(() => {
      setCopiedCategory(category);
      setTimeout(() => setCopiedCategory(null), 2000);
    });
  };

  const hashtagCategories = [
    { key: 'high_volume', label: 'High Volume (1M+ posts)', emoji: '🔥', color: 'bg-red-100 dark:bg-red-900' },
    { key: 'medium', label: 'Medium Competition (100K-1M posts)', emoji: '📈', color: 'bg-yellow-100 dark:bg-yellow-900' },
    { key: 'niche', label: 'Niche (10K-100K posts)', emoji: '🎯', color: 'bg-green-100 dark:bg-green-900' },
  ];

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
        Generated Hashtags
      </h2>

      <div className="flex justify-end mb-4">
        <button
          onClick={handleCopyAll}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          {copiedAll ? 'All Copied!' : 'Copy All Hashtags'}
        </button>
      </div>

      <div className="space-y-4">
        {hashtagCategories.map((category) => (
          <div key={category.key} className={`${category.color} border border-zinc-200 dark:border-zinc-800 rounded-lg p-4`}>
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium text-zinc-900 dark:text-zinc-50">
                {category.emoji} {category.label}
              </h3>
              <button
                onClick={() => handleCopyCategory(category.key, hashtags[category.key as keyof typeof hashtags])}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded-lg font-medium transition-colors"
              >
                {copiedCategory === category.key ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <div className="flex flex-wrap gap-2 text-sm">
              {hashtags[category.key as keyof typeof hashtags].map((hashtag, index) => (
                <span key={index} className="bg-zinc-200 dark:bg-zinc-800 px-2 py-1 rounded">
                  {hashtag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
        <p>💡 Tip: Mix high-volume and niche hashtags for optimal reach!</p>
        <p>📊 Total hashtags: {allHashtags.split(' ').filter(Boolean).length}</p>
      </div>
    </div>
  );
}