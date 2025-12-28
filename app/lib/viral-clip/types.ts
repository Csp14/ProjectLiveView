export type TargetPlatform = 'TikTok' | 'Shorts' | 'Reels';

export type ContentStyle = 'Story' | 'Funny' | 'Shock' | 'Informational' | 'Debate';

export interface TranscriptSegment {
  text: string;
  startMs: number;
  endMs: number;
  duration: number;
}

export interface ViralClip {
  id: string;
  videoId: string;
  startMs: number;
  endMs: number;
  durationMs: number;

  // Scoring
  viralScore: number;
  hookStrength: number;
  retentionLikelihood: number;
  editPotentialScore: number;

  // Content
  hookPreview: string;
  reasonWorks: string;
  suggestedCaption: string;
  suggestedTitle: string;

  // Platform
  targetPlatform: TargetPlatform;
  recommendedClipLengthMs: number;

  // Creator tools
  marked: boolean;
  notes: string;
}

export interface VideoAnalysis {
  videoId: string;
  title: string;
  channel: string;
  durationMs: number;
  clips: ViralClip[];
  analyzedAt: string;
  transcriptLanguage: string;
}

export interface AnalysisRequest {
  videoId: string;
  targetPlatform: TargetPlatform;
  clipLengthMs: number; // 15000, 30000, 45000, 60000
  contentStyle: ContentStyle;
  keywords?: string[];
  minEngagementIntensity?: number;
}

export interface YouTubeVideoMetadata {
  videoId: string;
  title: string;
  channel: string;
  description: string;
  durationMs: number;
}
