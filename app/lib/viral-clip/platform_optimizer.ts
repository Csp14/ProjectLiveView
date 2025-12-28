import { ViralClip, TargetPlatform } from './types';
import { calculateViralScore } from './scoring_engine';

export function applyPlatformWeights(clips: ViralClip[], platform: TargetPlatform): ViralClip[] {
  return clips.map((clip) => {
    let hookStrength = clip.hookStrength;
    let retentionLikelihood = clip.retentionLikelihood;
    let editPotentialScore = clip.editPotentialScore;

    const durationMs = clip.durationMs;

    if (platform === 'TikTok') {
      hookStrength = clamp(hookStrength * 1.2);
      retentionLikelihood = clamp(retentionLikelihood * 1.05);

      // Reduce slow builds: penalize if hook is weak
      if (clip.hookStrength < 60) {
        retentionLikelihood = clamp(retentionLikelihood * 0.9);
      }
    }

    if (platform === 'Shorts') {
      retentionLikelihood = clamp(retentionLikelihood * 1.0);

      // Favor story progression / clear payoff (proxy: higher retention)
      if (clip.retentionLikelihood >= 70) {
        retentionLikelihood = clamp(retentionLikelihood * 1.2);
      }

      // Favor 30-45s sweet spot
      if (durationMs >= 30000 && durationMs <= 45000) {
        hookStrength = clamp(hookStrength * 1.05);
        retentionLikelihood = clamp(retentionLikelihood * 1.05);
      } else if (durationMs < 25000) {
        retentionLikelihood = clamp(retentionLikelihood * 0.95);
      }
    }

    if (platform === 'Reels') {
      editPotentialScore = clamp(editPotentialScore * 1.15);
      hookStrength = clamp(hookStrength * 1.1);

      // Favor 15-30s quick cuts
      if (durationMs >= 15000 && durationMs <= 30000) {
        editPotentialScore = clamp(editPotentialScore * 1.1);
      }
    }

    const viralScore = calculateViralScore(hookStrength, retentionLikelihood, editPotentialScore);

    return {
      ...clip,
      targetPlatform: platform,
      hookStrength,
      retentionLikelihood,
      editPotentialScore,
      viralScore,
    };
  });
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.round(Math.min(max, Math.max(min, value)));
}
