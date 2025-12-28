import { PlayerInput, BaselineProjection } from './types';

/**
 * Generate baseline statistical projections for NFL players
 * These are starting points before context adjustments
 */

export function calculateBaselineProjection(input: PlayerInput): BaselineProjection {
  const { position, snapPercentage, targetShareOrCarryShare, redZoneUsage, projectedTeamPoints } = input;
  
  switch (position) {
    case 'QB':
      return calculateQBBaseline(snapPercentage, projectedTeamPoints, redZoneUsage);
    case 'RB':
      return calculateRBBaseline(snapPercentage, targetShareOrCarryShare, redZoneUsage, projectedTeamPoints);
    case 'WR':
      return calculateWRBaseline(snapPercentage, targetShareOrCarryShare, redZoneUsage, projectedTeamPoints);
    case 'TE':
      return calculateTEBaseline(snapPercentage, targetShareOrCarryShare, redZoneUsage, projectedTeamPoints);
    default:
      throw new Error(`Unknown position: ${position}`);
  }
}

function calculateQBBaseline(
  snapPct: number,
  teamPoints: number,
  redZoneUsage: number
): BaselineProjection {
  // QB typically plays most snaps, so snap% less relevant
  // Base passing volume on team's expected scoring
  
  const basePassingYards = teamPoints * 12; // Rough correlation: 1 point ≈ 12 passing yards
  const passingYards = Math.round(basePassingYards);
  
  // TD probability increases with red zone usage and team points
  const baseTDs = teamPoints * 0.15; // Expect ~15% of team points from QB TDs
  const passingTDs = Math.max(0, Math.round(baseTDs * (1 + redZoneUsage / 200)));
  
  // Some QBs rush - estimate minimal rushing contribution
  const rushingYards = Math.round(snapPct * 0.2); // Mobile QBs can add 20+ yards
  const rushingTDs = redZoneUsage > 50 ? 0.3 : 0.1; // Probability, not guaranteed
  
  // Fantasy points (standard scoring: 0.04/yd passing, 6pt TD, 0.1/yd rushing)
  const fantasyPoints = 
    (passingYards * 0.04) + 
    (passingTDs * 4) + // 4pt passing TD (can be adjusted)
    (rushingYards * 0.1) +
    (rushingTDs * 6);
  
  return {
    position: 'QB',
    passingYards,
    passingTDs,
    rushingYards,
    rushingTDs,
    fantasyPoints: Math.round(fantasyPoints * 10) / 10,
  };
}

function calculateRBBaseline(
  snapPct: number,
  carryShare: number,
  redZoneUsage: number,
  teamPoints: number
): BaselineProjection {
  // RB volume tied to snap% and carry share
  // More carries = more opportunity
  
  const baseCarries = (snapPct / 100) * (carryShare / 100) * 25; // Assume 25 team carries
  const carries = Math.round(baseCarries);
  
  const rushingYards = Math.round(carries * 4.2); // League average YPC
  
  // Receptions for pass-catching backs
  const receptionFactor = snapPct > 60 ? 0.15 : 0.08;
  const targets = Math.round(carries * receptionFactor);
  const receptions = Math.round(targets * 0.7); // 70% catch rate
  const receivingYards = Math.round(receptions * 7); // Yards per reception
  
  // TD probability
  const rushingTDs = (redZoneUsage / 100) * (teamPoints / 7) * 0.4; // RBs get ~40% of TDs
  const receivingTDs = (redZoneUsage / 100) * 0.2; // Some receiving TDs
  
  // PPR scoring
  const fantasyPoints = 
    (rushingYards * 0.1) +
    (rushingTDs * 6) +
    (receptions * 1) + // PPR
    (receivingYards * 0.1) +
    (receivingTDs * 6);
  
  return {
    position: 'RB',
    carries,
    rushingYards,
    rushingTDs,
    targets,
    receptions,
    receivingYards,
    receivingTDs,
    fantasyPoints: Math.round(fantasyPoints * 10) / 10,
  };
}

function calculateWRBaseline(
  snapPct: number,
  targetShare: number,
  redZoneUsage: number,
  teamPoints: number
): BaselineProjection {
  // WR production tied to snap% and target share
  
  const baseTargets = (snapPct / 100) * (targetShare / 100) * 35; // Assume 35 team pass attempts
  const targets = Math.round(baseTargets);
  
  const receptions = Math.round(targets * 0.65); // 65% catch rate (league average)
  const receivingYards = Math.round(receptions * 11); // Yards per reception
  
  // TD probability
  const receivingTDs = (redZoneUsage / 100) * (teamPoints / 7) * 0.3; // WRs get ~30% of TDs
  
  // PPR scoring
  const fantasyPoints = 
    (receptions * 1) +
    (receivingYards * 0.1) +
    (receivingTDs * 6);
  
  return {
    position: 'WR',
    targets,
    receptions,
    receivingYards,
    receivingTDs,
    fantasyPoints: Math.round(fantasyPoints * 10) / 10,
  };
}

function calculateTEBaseline(
  snapPct: number,
  targetShare: number,
  redZoneUsage: number,
  teamPoints: number
): BaselineProjection {
  // TE similar to WR but lower volume, higher TD rate in red zone
  
  const baseTargets = (snapPct / 100) * (targetShare / 100) * 35;
  const targets = Math.round(baseTargets * 0.7); // TEs typically get fewer targets than WRs
  
  const receptions = Math.round(targets * 0.68); // Slightly higher catch rate
  const receivingYards = Math.round(receptions * 9.5); // Lower YPR than WRs
  
  // TEs valuable in red zone
  const receivingTDs = (redZoneUsage / 100) * (teamPoints / 7) * 0.35;
  
  // PPR scoring
  const fantasyPoints = 
    (receptions * 1) +
    (receivingYards * 0.1) +
    (receivingTDs * 6);
  
  return {
    position: 'TE',
    targets,
    receptions,
    receivingYards,
    receivingTDs,
    fantasyPoints: Math.round(fantasyPoints * 10) / 10,
  };
}
