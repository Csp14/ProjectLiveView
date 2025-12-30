export interface InstagramCaptionRequest {
  image: string; // Base64 encoded image
  category?: 'travel' | 'food' | 'fashion' | 'business' | 'fitness' | 'pets' | 'lifestyle' | 'beauty' | 'other';
  tone?: 'fun' | 'professional' | 'aesthetic' | 'motivational' | 'casual';
  targetAudience?: string;
}

export interface InstagramCaptionResponse {
  labels: string[];
  description: string;
  colors: string[];
  captions: {
    short: string;
    engaging: string;
    emoji: string;
  };
  hashtags: {
    high_volume: string[];
    medium: string[];
    niche: string[];
  };
  error?: string;
}

export interface VisionAnalysisResult {
  labels: string[];
  description: string;
  colors: string[];
  objects: string[];
  scene: string;
  mood: string;
}

export interface CaptionGenerationInput {
  visionData: VisionAnalysisResult;
  category?: string;
  tone?: string;
  targetAudience?: string;
}

export interface HashtagCategory {
  name: string;
  hashtags: string[];
}