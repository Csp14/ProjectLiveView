import { TranscriptSegment, ViralClip, ContentStyle, TargetPlatform } from './types';
import { detectPause, calculateSentimentVariance } from './moment_detector';

interface CandidateMoment {
  startMs: number;
  endMs: number;
  hookType: string[];
  hookText: string;
  segments: TranscriptSegment[];
}

interface ScoringFactors {
  hookStrength: number;
  retentionLikelihood: number;
  editPotentialScore: number;
  reasons: string[];
}

export function scoreClips(
  moments: CandidateMoment[],
  videoId: string,
  contentStyle: ContentStyle,
  targetPlatform: TargetPlatform,
  allSegments: TranscriptSegment[]
): ViralClip[] {
  return moments.map((moment, index) => {
    const factors = calculateScoringFactors(moment, contentStyle, allSegments);
    const viralScore = calculateViralScore(
      factors.hookStrength,
      factors.retentionLikelihood,
      factors.editPotentialScore
    );

    const hookPreview = generateHookPreview(moment.segments);
    const suggestedCaption = generateCaption(moment);
    const suggestedTitle = generateTitle(moment);

    return {
      id: `clip-${index + 1}`,
      videoId,
      startMs: moment.startMs,
      endMs: moment.endMs,
      durationMs: moment.endMs - moment.startMs,
      viralScore,
      hookStrength: factors.hookStrength,
      retentionLikelihood: factors.retentionLikelihood,
      editPotentialScore: factors.editPotentialScore,
      hookPreview,
      reasonWorks: factors.reasons.join('. ') + '.',
      suggestedCaption,
      suggestedTitle,
      targetPlatform,
      recommendedClipLengthMs: moment.endMs - moment.startMs,
      marked: false,
      notes: '',
    };
  });
}

function calculateScoringFactors(
  moment: CandidateMoment,
  contentStyle: ContentStyle,
  allSegments: TranscriptSegment[]
): ScoringFactors {
  let hookStrength = 50;
  let retentionLikelihood = 50;
  let editPotentialScore = 50;
  const reasons: string[] = [];

  const hookText = moment.hookText.toLowerCase();
  const fullText = moment.segments.map(s => s.text).join(' ').toLowerCase();

  // Hook Strength scoring (0-100)
  if (moment.hookType.includes('hook_phrase')) {
    hookStrength += 25;
    reasons.push('Strong hook phrase detected');
  }

  if (moment.hookType.includes('question')) {
    hookStrength += 20;
    reasons.push('Engaging question hook');
  }

  if (moment.hookType.includes('opinion')) {
    hookStrength += 25;
    reasons.push('Strong opinion statement');
  }

  if (moment.hookType.includes('emotional')) {
    hookStrength += 15;
    reasons.push('Emotional language present');
  }

  if (moment.hookType.includes('exclamation')) {
    hookStrength += 10;
    reasons.push('High energy opening');
  }

  if (moment.hookType.includes('keyword_match')) {
    hookStrength += 15;
    reasons.push('Matches target keywords');
  }

  // Check for absolute claims (viral potential)
  if (/\b(never|always|everyone|nobody|no one|must|can't|won't)\b/.test(hookText)) {
    hookStrength += 10;
    reasons.push('Bold/absolute claim');
  }

  // Retention Likelihood scoring (0-100)
  const sentimentVariance = calculateSentimentVariance(moment.segments);
  if (sentimentVariance > 0.5) {
    retentionLikelihood += 20;
    reasons.push('High emotional variance');
  }

  // Check for story progression (setup → payoff)
  const hasSetup = /\b(so|because|after|when|before|first)\b/.test(fullText);
  const hasPayoff = /\b(then|finally|result|realized|discovered|found)\b/.test(fullText);
  if (hasSetup && hasPayoff) {
    retentionLikelihood += 25;
    reasons.push('Clear story progression');
  }

  // Novelty/uniqueness
  const hasNovelty = /\b(secret|hidden|nobody|rarely|uncommon|surprising)\b/.test(fullText);
  if (hasNovelty) {
    retentionLikelihood += 15;
    reasons.push('Novel or surprising information');
  }

  // Call to action
  const hasCallToAction = /\b(watch|look|check|remember|don't forget|pay attention)\b/.test(fullText);
  if (hasCallToAction) {
    retentionLikelihood += 15;
    reasons.push('Embedded call-to-action');
  }

  // Edit Potential scoring (0-100)
  // Check for natural pauses
  let pauseCount = 0;
  for (let i = 0; i < moment.segments.length - 1; i++) {
    if (detectPause(moment.segments, i)) {
      pauseCount++;
    }
  }
  if (pauseCount >= 2) {
    editPotentialScore += 20;
    reasons.push('Natural cut points available');
  }

  // Single speaker assumption (no dialog detection in transcript)
  editPotentialScore += 15;

  // Visual change signals
  const hasVisualCues = /\b(here|this|that|look|see|watch)\b/.test(fullText);
  if (hasVisualCues) {
    editPotentialScore += 15;
    reasons.push('Visual reference points');
  }

  // B-roll friendly (descriptive language)
  const hasDescriptive = /\b(like|similar|imagine|picture|show)\b/.test(fullText);
  if (hasDescriptive) {
    editPotentialScore += 10;
    reasons.push('B-roll friendly content');
  }

  // Content style adjustments
  if (contentStyle === 'Story') {
    if (hasSetup && hasPayoff) retentionLikelihood += 10;
  } else if (contentStyle === 'Funny') {
    if (moment.hookType.includes('humor')) {
      hookStrength += 15;
      retentionLikelihood += 10;
    }
  } else if (contentStyle === 'Shock') {
    if (/\b(never|always|everyone|nobody)\b/.test(fullText)) {
      hookStrength += 15;
    }
  } else if (contentStyle === 'Informational') {
    if (/\b(how|why|what|learn|understand|explain)\b/.test(fullText)) {
      retentionLikelihood += 10;
    }
  } else if (contentStyle === 'Debate') {
    if (moment.hookType.includes('opinion')) {
      hookStrength += 10;
      retentionLikelihood += 10;
    }
  }

  // Cap scores at 100
  hookStrength = Math.min(100, hookStrength);
  retentionLikelihood = Math.min(100, retentionLikelihood);
  editPotentialScore = Math.min(100, editPotentialScore);

  return {
    hookStrength,
    retentionLikelihood,
    editPotentialScore,
    reasons,
  };
}

export function calculateViralScore(
  hookStrength: number,
  retentionLikelihood: number,
  editPotentialScore: number
): number {
  return Math.round(hookStrength * 0.4 + retentionLikelihood * 0.35 + editPotentialScore * 0.25);
}

function generateHookPreview(segments: TranscriptSegment[]): string {
  const text = segments.slice(0, 3).map(s => s.text).join(' ');
  if (text.length > 150) {
    return text.substring(0, 147) + '...';
  }
  return text;
}

function generateCaption(moment: CandidateMoment): string {
  const hookText = moment.hookText;

  if (moment.hookType.includes('question')) {
    return hookText;
  }

  if (moment.hookType.includes('opinion')) {
    return hookText;
  }

  const firstSentence = moment.segments[0]?.text || hookText;
  if (firstSentence.length > 100) {
    return firstSentence.substring(0, 97) + '...';
  }

  return firstSentence;
}

function generateTitle(moment: CandidateMoment): string {
  const hookText = moment.hookText.toLowerCase();

  if (hookText.includes('wait until') || hookText.includes('you won\'t believe')) {
    return moment.hookText;
  }

  if (hookText.includes('why') || hookText.includes('how')) {
    return moment.hookText;
  }

  if (moment.hookType.includes('emotional') || moment.hookType.includes('exclamation')) {
    return moment.hookText;
  }

  const words = moment.segments.slice(0, 2).map(s => s.text).join(' ');
  const shortened = words.split(' ').slice(0, 8).join(' ');
  
  if (shortened.length < words.length) {
    return shortened + '...';
  }

  return shortened;
}
