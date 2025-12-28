'use client';

import React, { useState } from 'react';
import VideoInput from './viral-clip/VideoInput';
import AnalysisResults from './viral-clip/AnalysisResults';
import { AnalysisRequest, VideoAnalysis } from '@/app/lib/viral-clip/types';

export default function ViralClipFinder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<VideoAnalysis | null>(null);

  const handleAnalyze = async (req: AnalysisRequest) => {
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/analyze-clip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(req),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const message = data?.error || 'Failed to analyze video';
        setAnalysis(null);
        setError(message);
        return;
      }

      const data: VideoAnalysis = await response.json();
      setAnalysis(data);
    } catch {
      setAnalysis(null);
      setError('Network error while analyzing video');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setError(null);
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      {!analysis ? (
        <VideoInput onAnalyze={handleAnalyze} loading={loading} error={error} />
      ) : (
        <AnalysisResults analysis={analysis} onReset={handleReset} />
      )}
    </div>
  );
}
