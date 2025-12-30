'use client';

import React from 'react';

interface UserPreferencesProps {
  preferences: {
    category: 'travel' | 'food' | 'fashion' | 'business' | 'fitness' | 'pets' | 'lifestyle' | 'beauty' | 'other';
    tone: 'fun' | 'professional' | 'aesthetic' | 'motivational' | 'casual';
    targetAudience: string;
  };
  onPreferencesChange: (preferences: {
    category: 'travel' | 'food' | 'fashion' | 'business' | 'fitness' | 'pets' | 'lifestyle' | 'beauty' | 'other';
    tone: 'fun' | 'professional' | 'aesthetic' | 'motivational' | 'casual';
    targetAudience: string;
  }) => void;
}

export default function UserPreferences({ 
  preferences, 
  onPreferencesChange 
}: UserPreferencesProps) {
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onPreferencesChange({
      ...preferences,
      category: e.target.value as 'travel' | 'food' | 'fashion' | 'business' | 'fitness' | 'pets' | 'lifestyle' | 'beauty' | 'other',
    });
  };

  const handleToneChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onPreferencesChange({
      ...preferences,
      tone: e.target.value as 'fun' | 'professional' | 'aesthetic' | 'motivational' | 'casual',
    });
  };

  const handleTargetAudienceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onPreferencesChange({
      ...preferences,
      targetAudience: e.target.value,
    });
  };

  const categories = [
    { value: 'travel', label: 'Travel' },
    { value: 'food', label: 'Food' },
    { value: 'fashion', label: 'Fashion' },
    { value: 'business', label: 'Business' },
    { value: 'fitness', label: 'Fitness' },
    { value: 'pets', label: 'Pets' },
    { value: 'lifestyle', label: 'Lifestyle' },
    { value: 'beauty', label: 'Beauty' },
    { value: 'other', label: 'Other' },
  ];

  const tones = [
    { value: 'fun', label: 'Fun' },
    { value: 'professional', label: 'Professional' },
    { value: 'aesthetic', label: 'Aesthetic' },
    { value: 'motivational', label: 'Motivational' },
    { value: 'casual', label: 'Casual' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        {/* Category Select */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Post Category
          </label>
          <select
            value={preferences.category}
            onChange={handleCategoryChange}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {categories.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tone Select */}
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
            Tone
          </label>
          <select
            value={preferences.tone}
            onChange={handleToneChange}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {tones.map((tone) => (
              <option key={tone.value} value={tone.value}>
                {tone.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Target Audience */}
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          Target Audience (Optional)
        </label>
        <input
          type="text"
          value={preferences.targetAudience}
          onChange={handleTargetAudienceChange}
          placeholder="e.g., Fitness enthusiasts, Foodies, Travel bloggers"
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        />
      </div>

      {/* Help Text */}
      <div className="text-sm text-zinc-600 dark:text-zinc-400">
        <p>Customize your captions based on your content type and desired tone.</p>
        <p className="mt-1">The AI will tailor the captions and hashtags to match your preferences.</p>
      </div>
    </div>
  );
}