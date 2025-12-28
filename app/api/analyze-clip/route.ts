import { NextRequest, NextResponse } from 'next/server';
import { AnalysisRequest, VideoAnalysis, TranscriptSegment } from '@/app/lib/viral-clip/types';
import { fetchYouTubeMetadata, extractCaptions, parseTranscript } from '@/app/lib/viral-clip/transcript_analyzer';
import { extractVideoId } from '@/app/lib/viral-clip/youtube_utils';
import { detectMoments } from '@/app/lib/viral-clip/moment_detector';
import { scoreClips } from '@/app/lib/viral-clip/scoring_engine';
import { applyPlatformWeights } from '@/app/lib/viral-clip/platform_optimizer';

export async function POST(request: NextRequest) {
  try {
    const body: AnalysisRequest = await request.json();

    const { videoId: inputVideoId, targetPlatform, clipLengthMs, contentStyle, keywords } = body;

    if (!inputVideoId) {
      return NextResponse.json({ error: 'Missing videoId' }, { status: 400 });
    }

    if (!targetPlatform || !clipLengthMs || !contentStyle) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let videoId: string;
    try {
      videoId = extractVideoId(inputVideoId);
    } catch {
      return NextResponse.json({ error: 'Invalid YouTube URL or video ID' }, { status: 400 });
    }

    // 1) Fetch video metadata
    let metadata;
    try {
      metadata = await fetchYouTubeMetadata(videoId);
    } catch (error) {
      const status = getYouTubeApiErrorStatus(error);
      const message =
        status === 429
          ? 'YouTube API rate limited or quota exceeded. Please try again later.'
          : 'Failed to fetch YouTube metadata';
      return NextResponse.json({ error: message }, { status });
    }

    // 2) Extract captions / transcript
    let captionSegments: TranscriptSegment[];
    let transcriptLanguage = 'en';

    try {
      const captionsResult = await extractCaptions(videoId);
      captionSegments = captionsResult.segments;
      transcriptLanguage = captionsResult.transcriptLanguage;
    } catch {
      return NextResponse.json(
        { error: 'Captions unavailable for this video. Try a video with captions enabled.' },
        { status: 400 }
      );
    }

    // 3) Parse transcript
    const transcript = parseTranscript(captionSegments);

    if (transcript.length === 0) {
      return NextResponse.json(
        { error: 'Transcript could not be parsed for this video.' },
        { status: 400 }
      );
    }

    // 4) Detect candidate moments
    let moments = detectMoments(transcript, clipLengthMs, contentStyle, keywords || []);

    // Fallback: if too few moments, sample the transcript by time to ensure at least 5
    if (moments.length < 5) {
      const fallbackMoments = createFallbackMoments(transcript, clipLengthMs, 5 - moments.length);
      moments = [...moments, ...fallbackMoments];
    }

    // 5) Score clips
    const clips = scoreClips(moments, videoId, contentStyle, targetPlatform, transcript);

    // 6) Platform optimization
    const optimizedClips = applyPlatformWeights(clips, targetPlatform)
      .sort((a, b) => b.viralScore - a.viralScore)
      .slice(0, 25);

    const response: VideoAnalysis = {
      videoId,
      title: metadata.title,
      channel: metadata.channel,
      durationMs: metadata.durationMs,
      clips: optimizedClips,
      analyzedAt: new Date().toISOString(),
      transcriptLanguage,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Analyze clip error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

interface CandidateMoment {
  startMs: number;
  endMs: number;
  hookType: string[];
  hookText: string;
  segments: TranscriptSegment[];
}

function createFallbackMoments(
  transcript: TranscriptSegment[],
  clipLengthMs: number,
  count: number
): CandidateMoment[] {
  const moments: CandidateMoment[] = [];
  const totalMs = transcript[transcript.length - 1]?.endMs || 0;
  if (totalMs === 0) return moments;

  const step = Math.max(60000, Math.floor(totalMs / (count + 1))); // at least every 60s

  for (let i = 1; i <= count; i++) {
    const targetStart = step * i;
    const startIndex = transcript.findIndex((s) => s.startMs >= targetStart);
    if (startIndex === -1) continue;

    const start = transcript[startIndex];
    const segments: TranscriptSegment[] = [];
    let endMs = start.startMs;

    for (let j = startIndex; j < transcript.length; j++) {
      segments.push(transcript[j]);
      endMs = transcript[j].endMs;
      if (endMs - start.startMs >= clipLengthMs) break;
    }

    if (segments.length === 0) continue;

    moments.push({
      startMs: start.startMs,
      endMs,
      hookType: ['fallback'],
      hookText: segments[0].text,
      segments,
    });
  }

  return moments;
}

function getYouTubeApiErrorStatus(error: unknown): number {
  // Default: treat as server error
  const message = error instanceof Error ? error.message : '';

  // Our metadata fetch throws "YouTube API error: <status>"
  const match = message.match(/YouTube API error:\s*(\d+)/);
  if (match) {
    const status = Number(match[1]);
    if (status === 429) return 429;
    if (status === 403) return 429; // often quota exceeded
    if (status >= 400 && status < 500) return 400;
  }

  return 500;
}
