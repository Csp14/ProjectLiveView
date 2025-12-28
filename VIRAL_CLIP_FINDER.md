# Viral Clip Finder - Implementation Documentation

## Overview

The Viral Clip Finder is a standalone analysis tool integrated into the Sports Analytics Suite that helps content creators identify high-potential short-form clip moments from long-form YouTube videos for ethical editing and commentary workflows.

## Features

- **YouTube Integration**: Extracts video metadata and transcripts from YouTube videos
- **Intelligent Moment Detection**: Identifies candidate clip moments based on:
  - Hook phrases and strong openings
  - Emotional language and intensity
  - Questions and opinions
  - Topic shifts and story progression
  - Keyword matching
- **Multi-factor Scoring**: Evaluates clips on:
  - Hook Strength (0-100)
  - Retention Likelihood (0-100)
  - Edit Potential (0-100)
  - Overall Viral Score (weighted composite)
- **Platform Optimization**: Tailors scoring for TikTok, YouTube Shorts, and Instagram Reels
- **Editing Tools**:
  - Timestamp extraction
  - Suggested captions and titles
  - Mark/unmark clips for editing
  - Add notes to clips
  - Export as CSV or JSON
  - Copy timestamps to clipboard

## Setup

### 1. Install Dependencies

Dependencies are already installed during the implementation. If needed:

```bash
npm install youtube-transcript-api
```

### 2. Configure YouTube API (Optional)

For video metadata fetching, configure a YouTube Data API v3 key:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable YouTube Data API v3
4. Create credentials (API key)
5. Add to `.env.local`:

```env
YOUTUBE_API_KEY=your_api_key_here
```

**Note**: The transcript extraction works without the YouTube API key, but video metadata (title, channel, duration) requires it. If not configured, the metadata fetch will fail gracefully.

## Architecture

```
/app
  /components
    /viral-clip/
      VideoInput.tsx          → YouTube URL + platform/length prefs
      AnalysisResults.tsx     → Ranked clips display
      ClipCard.tsx            → Individual clip card
      ClipExporter.tsx        → CSV/JSON export
    ViralClipFinder.tsx       → Main container component
  /lib/viral-clip/
    types.ts                  → Clip & analysis interfaces
    transcript_analyzer.ts    → YouTube captions → structured transcript
    moment_detector.ts        → Identify candidate moments
    scoring_engine.ts         → Viral score calculation
    platform_optimizer.ts     → Platform-specific weighting
    youtube_utils.ts          → Utility functions
  /api
    /analyze-clip/
      route.ts                → POST endpoint for analysis
```

## Usage

### From UI

1. Navigate to the Sports Analytics Suite
2. Click "🎬 Viral Clip Finder" mode button
3. Enter a YouTube URL or video ID
4. Select target platform (TikTok, Shorts, Reels)
5. Choose clip length preference (15s, 30s, 45s, 60s)
6. Select content style (Story, Funny, Shock, Informational, Debate)
7. Optionally add keywords
8. Click "Analyze Video"

### API Endpoint

**POST `/api/analyze-clip`**

Request:
```json
{
  "videoId": "dQw4w9WgXcQ",
  "targetPlatform": "TikTok",
  "clipLengthMs": 30000,
  "contentStyle": "Informational",
  "keywords": ["surprise", "reveal"]
}
```

Response:
```json
{
  "videoId": "dQw4w9WgXcQ",
  "title": "Video Title",
  "channel": "Channel Name",
  "durationMs": 900000,
  "clips": [
    {
      "id": "clip-1",
      "startMs": 760000,
      "endMs": 790000,
      "durationMs": 30000,
      "viralScore": 87,
      "hookStrength": 90,
      "retentionLikelihood": 82,
      "editPotentialScore": 78,
      "hookPreview": "Most people don't realize...",
      "reasonWorks": "Strong opinion statement. High emotional variance...",
      "suggestedCaption": "Most people don't realize this is why...",
      "suggestedTitle": "The Truth About...",
      "targetPlatform": "TikTok",
      "recommendedClipLengthMs": 30000,
      "marked": false,
      "notes": ""
    }
  ],
  "analyzedAt": "2025-01-09T12:34:56Z",
  "transcriptLanguage": "en"
}
```

## Scoring Algorithm

### Hook Strength (40% weight)
- Hook phrases: +25
- Questions: +20
- Strong opinions: +25
- Emotional language: +15
- Exclamations: +10
- Keyword match: +15
- Absolute claims: +10

### Retention Likelihood (35% weight)
- High emotional variance: +20
- Story progression (setup → payoff): +25
- Novel/surprising information: +15
- Call-to-action: +15
- Content style bonuses

### Edit Potential (25% weight)
- Natural pauses/cut points: +20
- Single speaker assumption: +15
- Visual reference points: +15
- B-roll friendly: +10

**Viral Score = (Hook × 0.4) + (Retention × 0.35) + (Edit × 0.25)**

### Platform Adjustments

**TikTok:**
- Hook strength: ×1.2 (fast hooks critical)
- Retention: ×1.05
- Penalize weak hooks (< 60): ×0.9 retention

**YouTube Shorts:**
- Retention: ×1.2 for high-retention clips (≥ 70)
- Favor 30-45s clips: ×1.05 hook & retention

**Instagram Reels:**
- Edit potential: ×1.15
- Hook strength: ×1.1
- Favor 15-30s clips: ×1.1 edit potential

## Ethical Considerations

This tool is designed for **analysis and editing assistance** only. Key ethical guidelines:

1. **Fair Use**: Intended for transformative commentary and analysis
2. **No Automation**: Does not download or repost content automatically
3. **Creator Responsibility**: Users must respect copyright and fair use
4. **Transcript Only**: Analyzes text transcripts, not video content
5. **Attribution**: Users should credit original sources

The UI includes prominent ethical messaging to reinforce these guidelines.

## Limitations

1. **Requires Captions**: Only works with videos that have captions/transcripts available
2. **Text-Based**: Analysis is purely transcript-based; doesn't analyze visual content
3. **Language**: Currently optimized for English content
4. **API Quotas**: YouTube API has daily quota limits
5. **Transcript Quality**: Relies on YouTube's auto-generated or manual captions

## Error Handling

- **Invalid URL**: Client-side validation before API call
- **No Captions**: Returns 400 with clear error message
- **API Rate Limit**: Returns 429 status code
- **Video Not Found**: Returns 400 with appropriate error
- **Server Errors**: Returns 500 with generic error message

## Future Enhancements

Potential improvements:
- Multi-language support
- Visual analysis (thumbnails, scene changes)
- Batch processing
- Export to video editing software formats
- Collaboration features (share marked clips)
- Historical tracking and analytics
- Integration with other video platforms

## Testing

Recommended test cases:
1. Valid YouTube video with captions
2. Video without captions (error handling)
3. Invalid URL format
4. Different platforms (TikTok, Shorts, Reels)
5. Different content styles
6. Keyword filtering
7. CSV/JSON export functionality
8. Mark/unmark and notes features
9. Dark mode styling
10. Mobile responsiveness

## Dependencies

- `youtube-transcript-api@^3.0.6` - Transcript extraction
- YouTube Data API v3 (optional) - Video metadata

## License & Compliance

Users of this tool are responsible for:
- Complying with YouTube Terms of Service
- Respecting copyright and fair use laws
- Obtaining necessary permissions for content usage
- Following platform-specific content policies

This is an analysis tool only and does not constitute legal advice.
