import { TranscriptSegment, YouTubeVideoMetadata } from './types';

export async function fetchYouTubeMetadata(videoId: string): Promise<YouTubeVideoMetadata> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error('YouTube API key not configured');
  }

  const response = await fetch(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet,contentDetails&id=${videoId}&key=${apiKey}`
  );

  if (!response.ok) {
    throw new Error(`YouTube API error: ${response.status}`);
  }

  const data = await response.json();

  if (!data.items || data.items.length === 0) {
    throw new Error('Video not found');
  }

  const video = data.items[0];
  const durationStr = video.contentDetails.duration;
  const durationMs = parseISO8601Duration(durationStr);

  return {
    videoId,
    title: video.snippet.title,
    channel: video.snippet.channelTitle,
    description: video.snippet.description,
    durationMs,
  };
}

function parseISO8601Duration(duration: string): number {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;

  const hours = parseInt(match[1] || '0', 10);
  const minutes = parseInt(match[2] || '0', 10);
  const seconds = parseInt(match[3] || '0', 10);

  return (hours * 3600 + minutes * 60 + seconds) * 1000;
}

export async function extractCaptions(videoId: string): Promise<{
  segments: TranscriptSegment[];
  transcriptLanguage: string;
}> {
  try {
    const TranscriptClient = (await import('youtube-transcript-api')).default;
    const client = new TranscriptClient();

    await client.ready;

    const transcript = await client.getTranscript(videoId);

    if (!transcript || !transcript.tracks || transcript.tracks.length === 0) {
      throw new Error('No transcript available for this video');
    }

    interface Track {
      language?: string;
      languageCode?: string;
      transcript: Array<{
        text: string;
        start: string;
        dur: string;
      }>;
    }

    const manualTrack = transcript.tracks.find((t: Track) =>
      typeof t.language === 'string' && !t.language.toLowerCase().includes('auto-generated')
    );
    const track = manualTrack || transcript.tracks[0];

    if (!track.transcript || track.transcript.length === 0) {
      throw new Error('No transcript segments available');
    }

    const transcriptLanguage =
      transcript.languages?.[0]?.languageCode ||
      (typeof track.languageCode === 'string' ? track.languageCode : 'en');

    const segments = track.transcript.map((segment) => {
      const startSec = parseFloat(segment.start);
      const durSec = parseFloat(segment.dur);

      return {
        text: String(segment.text || ''),
        startMs: Math.floor(startSec * 1000),
        endMs: Math.floor((startSec + durSec) * 1000),
        duration: Math.floor(durSec * 1000),
      };
    });

    return { segments, transcriptLanguage };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to extract captions: ${error.message}`);
    }
    throw new Error('Failed to extract captions');
  }
}

export function parseTranscript(segments: TranscriptSegment[]): TranscriptSegment[] {
  // Clean and normalize transcript segments
  return segments.map((segment) => ({
    ...segment,
    text: segment.text
      .replace(/\[.*?\]/g, '') // Remove annotations like [Music]
      .replace(/\(.*?\)/g, '') // Remove parenthetical notes
      .trim(),
  }))
  .filter((segment) => segment.text.length > 0);
}
