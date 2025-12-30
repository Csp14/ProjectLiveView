'use client';

import React, { useState } from 'react';
import PhotoUpload from '@/app/components/InstagramGenerator/PhotoUpload';
import UserPreferences from '@/app/components/InstagramGenerator/UserPreferences';
import CaptionOutput from '@/app/components/InstagramGenerator/CaptionOutput';
import HashtagOutput from '@/app/components/InstagramGenerator/HashtagOutput';
import LoadingState from '@/app/components/InstagramGenerator/LoadingState';
import { InstagramCaptionResponse } from '@/app/lib/instagram-types';

export default function InstagramCaptionGenerator() {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<InstagramCaptionResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userPreferences, setUserPreferences] = useState({
    category: 'lifestyle' as const,
    tone: 'casual' as const,
    targetAudience: ''
  });

  const handleImageUpload = (file: File) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!imageFile) {
      setError('Please upload an image first');
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (imageFile.size > maxSize) {
      setError('Image size exceeds 5MB limit');
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(imageFile.type)) {
      setError('Only JPG and PNG images are allowed');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Convert image to base64
      const base64Image = await convertFileToBase64(imageFile);

      // Call API
      const response = await fetch('/api/vision/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          image: base64Image,
          category: userPreferences.category,
          tone: userPreferences.tone,
          targetAudience: userPreferences.targetAudience || undefined,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to analyze image');
      }

      const data: InstagramCaptionResponse = await response.json();
      setResult(data);
    } catch (err) {
      console.error('Generation error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate captions');
    } finally {
      setIsLoading(false);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50">
            Instagram Caption & Hashtag Generator
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400">
            Upload your photo and get AI-generated captions and hashtags
          </p>
        </div>

        {/* Photo Upload Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
            Upload Your Photo
          </h2>
          <PhotoUpload 
            onImageUpload={handleImageUpload} 
            onRemoveImage={handleRemoveImage}
            imagePreview={imagePreview}
          />
        </div>

        {/* User Preferences */}
        {imageFile && (
          <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
              Customize Your Captions
            </h2>
            <UserPreferences 
              preferences={userPreferences}
              onPreferencesChange={setUserPreferences}
            />
          </div>
        )}

        {/* Generate Button */}
        {imageFile && (
          <div className="text-center">
            <button
              onClick={handleGenerate}
              disabled={isLoading}
              className={`px-8 py-4 rounded-lg text-lg font-semibold transition-colors ${
                isLoading
                  ? 'bg-blue-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isLoading ? 'Generating...' : 'Generate Captions & Hashtags'}
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg p-4 text-red-700 dark:text-red-300">
            <p className="font-medium">Error: {error}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-6">
            <CaptionOutput captions={result.captions} />
            <HashtagOutput hashtags={result.hashtags} />
          </div>
        )}

        {/* Info Section */}
        <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-3">
            How It Works
          </h3>
          <div className="space-y-3 text-sm text-blue-800 dark:text-blue-200">
            <p>✅ Upload any JPG/PNG image (max 5MB)</p>
            <p>✅ AI analyzes your image for objects, colors, and context</p>
            <p>✅ Get 3 different caption styles to choose from</p>
            <p>✅ Receive 20-30 optimized hashtags for maximum reach</p>
            <p>✅ Customize captions with category, tone, and audience preferences</p>
          </div>
        </div>
      </div>
    </div>
  );
}