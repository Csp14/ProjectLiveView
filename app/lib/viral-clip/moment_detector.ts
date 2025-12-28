import { TranscriptSegment, ContentStyle } from './types';

interface CandidateMoment {
  startMs: number;
  endMs: number;
  hookType: string[];
  hookText: string;
  segments: TranscriptSegment[];
}

// Emotional language indicators
const EMOTIONAL_WORDS = [
  'amazing', 'incredible', 'unbelievable', 'shocked', 'wow', 'crazy', 
  'insane', 'ridiculous', 'wild', 'devastating', 'epic', 'massive',
  'perfect', 'terrible', 'awful', 'fantastic', 'brilliant', 'worst',
  'best', 'huge', 'enormous', 'tiny', 'hilarious', 'horrifying'
];

// Hook phrases
const HOOK_PHRASES = [
  'wait until', 'you won\'t believe', 'let me explain', 'here\'s the thing',
  'most people don\'t', 'nobody tells you', 'the truth is', 'what if i told you',
  'this is why', 'the secret', 'nobody knows', 'you need to know',
  'i\'m gonna show you', 'watch this', 'check this out', 'look at this',
  'listen to this', 'here\'s what', 'the problem is', 'the reason'
];

// Opinion indicators
const OPINION_INDICATORS = [
  'i think', 'i believe', 'in my opinion', 'honestly', 'personally',
  'the truth is', 'let me tell you', 'here\'s my take', 'real talk',
  'to be honest', 'if you ask me'
];

export function detectMoments(
  transcript: TranscriptSegment[],
  targetLengthMs: number,
  contentStyle: ContentStyle,
  keywords: string[] = []
): CandidateMoment[] {
  const moments: CandidateMoment[] = [];
  const minGapMs = 5000; // Minimum 5 seconds between moments

  for (let i = 0; i < transcript.length; i++) {
    const segment = transcript[i];
    const lowerText = segment.text.toLowerCase();
    const hookTypes: string[] = [];

    // Skip if too close to previous moment
    if (moments.length > 0) {
      const lastMoment = moments[moments.length - 1];
      if (segment.startMs - lastMoment.startMs < minGapMs) {
        continue;
      }
    }

    // Check for hook phrases
    if (HOOK_PHRASES.some(phrase => lowerText.includes(phrase))) {
      hookTypes.push('hook_phrase');
    }

    // Check for questions
    if (lowerText.includes('?') || lowerText.match(/^(what|why|how|when|where|who|which)/)) {
      hookTypes.push('question');
    }

    // Check for emotional language
    if (EMOTIONAL_WORDS.some(word => lowerText.includes(word))) {
      hookTypes.push('emotional');
    }

    // Check for opinions
    if (OPINION_INDICATORS.some(phrase => lowerText.includes(phrase))) {
      hookTypes.push('opinion');
    }

    // Check for exclamations
    if (lowerText.includes('!') || segment.text.match(/[A-Z]{3,}/)) {
      hookTypes.push('exclamation');
    }

    // Check for keywords if provided
    if (keywords.length > 0 && keywords.some(kw => lowerText.includes(kw.toLowerCase()))) {
      hookTypes.push('keyword_match');
    }

    // Content style specific detection
    if (contentStyle === 'Funny' && 
        (lowerText.includes('😂') || lowerText.includes('haha') || lowerText.includes('lol'))) {
      hookTypes.push('humor');
    }

    if (contentStyle === 'Shock' && 
        (lowerText.match(/\b(never|always|everyone|nobody|no one)\b/))) {
      hookTypes.push('absolute_claim');
    }

    // If we found hook indicators, this is a candidate moment
    if (hookTypes.length > 0) {
      const clipSegments = collectClipSegments(transcript, i, targetLengthMs);
      
      if (clipSegments.length > 0) {
        moments.push({
          startMs: segment.startMs,
          endMs: clipSegments[clipSegments.length - 1].endMs,
          hookType: hookTypes,
          hookText: segment.text,
          segments: clipSegments,
        });
      }
    }
  }

  return moments;
}

function collectClipSegments(
  transcript: TranscriptSegment[],
  startIndex: number,
  targetLengthMs: number
): TranscriptSegment[] {
  const segments: TranscriptSegment[] = [];
  const startMs = transcript[startIndex].startMs;
  let currentMs = startMs;

  for (let i = startIndex; i < transcript.length; i++) {
    const segment = transcript[i];
    segments.push(segment);
    currentMs = segment.endMs;

    if (currentMs - startMs >= targetLengthMs) {
      break;
    }
  }

  return segments;
}

export function detectTopicShift(current: TranscriptSegment, previous: TranscriptSegment): boolean {
  // Simple topic shift detection based on vocabulary change
  const currentWords = new Set(current.text.toLowerCase().split(/\s+/));
  const previousWords = new Set(previous.text.toLowerCase().split(/\s+/));

  // Calculate overlap
  let overlap = 0;
  currentWords.forEach(word => {
    if (previousWords.has(word)) overlap++;
  });

  const overlapRatio = overlap / Math.max(currentWords.size, previousWords.size);
  
  // Low overlap suggests topic shift
  return overlapRatio < 0.3;
}

export function detectPause(segments: TranscriptSegment[], index: number): boolean {
  if (index >= segments.length - 1) return false;

  const current = segments[index];
  const next = segments[index + 1];
  
  const gapMs = next.startMs - current.endMs;
  
  // Pause is 1+ seconds
  return gapMs >= 1000;
}

export function calculateSentimentVariance(segments: TranscriptSegment[]): number {
  // Simple sentiment estimation based on word choice
  const sentiments = segments.map(segment => {
    const text = segment.text.toLowerCase();
    let score = 0;

    // Positive words
    if (/\b(good|great|awesome|love|best|perfect|happy|excellent)\b/.test(text)) {
      score += 1;
    }

    // Negative words
    if (/\b(bad|terrible|worst|hate|awful|horrible|sad|poor)\b/.test(text)) {
      score -= 1;
    }

    // Emotional intensity
    if (text.includes('!') || text.match(/[A-Z]{3,}/)) {
      score += 0.5;
    }

    return score;
  });

  // Calculate variance
  if (sentiments.length === 0) return 0;
  
  const mean = sentiments.reduce((a, b) => a + b, 0) / sentiments.length;
  const variance = sentiments.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / sentiments.length;
  
  return Math.sqrt(variance); // Return standard deviation
}
