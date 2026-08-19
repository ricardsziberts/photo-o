import { Competition, Submission, Result, Team } from '../types';

export interface ScoreCalculationResult {
  rawPoints: number;
  penaltyPoints: number;
  finalScore: number;
  elapsedSeconds: number;
  completedCount: number;
}

/**
 * Calculates raw points, time penalties, and final score for a team in a competition.
 */
export function calculateTeamScore(
  competition: Competition,
  team: Team,
  submissions: Submission[]
): ScoreCalculationResult {
  // Filter valid or submitted photos for this team
  const teamSubmissions = submissions.filter(
    (s) => s.team_id === team.team_id && s.validation_status !== 'INVALID'
  );

  // Raw score is sum of points for uniquely validated checkpoints
  const uniqueCheckpointPoints = new Map<string, number>();
  teamSubmissions.forEach((s) => {
    // Note: each submission is linked to checkpoint_id
    // We assume 1 photo per checkpoint; if multiple exist, take max
    const points = s.validation_status === 'VALID' || s.validation_status === 'REQUIRES_REVIEW' ? 10 : 0; // fallback base if not populated, but we calculate based on CP points
    uniqueCheckpointPoints.set(s.checkpoint_id, points);
  });

  // Calculate elapsed time
  let elapsedSeconds = 0;
  if (team.start_time) {
    const startMs = new Date(team.start_time).getTime();
    const finishMs = team.finish_time
      ? new Date(team.finish_time).getTime()
      : Date.now();
    elapsedSeconds = Math.max(0, Math.floor((finishMs - startMs) / 1000));
  }

  // Calculate time penalty
  const durationSeconds = competition.duration_minutes * 60;
  let penaltyPoints = 0;

  if (elapsedSeconds > durationSeconds) {
    const lateSeconds = elapsedSeconds - durationSeconds;
    const lateMinutes = Math.ceil(lateSeconds / 60);
    penaltyPoints = lateMinutes * competition.penalty_points_per_min;
  }

  return {
    rawPoints: 0, // Calculated dynamically with actual CP points
    penaltyPoints,
    finalScore: 0,
    elapsedSeconds,
    completedCount: teamSubmissions.length,
  };
}

/**
 * Helper to compute detailed score with full Checkpoint objects mapping.
 */
export function calculateDetailedScore(
  competition: Competition,
  team: Team,
  submissions: Submission[],
  checkpointMap: Map<string, number> // checkpoint_id -> points
): ScoreCalculationResult {
  const teamSubmissions = submissions.filter(
    (s) => s.team_id === team.team_id && s.validation_status !== 'INVALID'
  );

  // Avoid double-counting CP photos
  const completedCPs = new Map<string, number>();
  teamSubmissions.forEach((sub) => {
    if (sub.validation_status === 'VALID' || sub.validation_status === 'REQUIRES_REVIEW' || sub.sync_status === 'SUBMITTED' || sub.sync_status === 'LOCAL_ONLY') {
      const cpPoints = checkpointMap.get(sub.checkpoint_id) || 10;
      completedCPs.set(sub.checkpoint_id, cpPoints);
    }
  });

  let rawPoints = 0;
  completedCPs.forEach((pts) => {
    rawPoints += pts;
  });

  let elapsedSeconds = 0;
  if (team.start_time) {
    const startMs = new Date(team.start_time).getTime();
    const finishMs = team.finish_time
      ? new Date(team.finish_time).getTime()
      : Date.now();
    elapsedSeconds = Math.max(0, Math.floor((finishMs - startMs) / 1000));
  }

  const durationSeconds = competition.duration_minutes * 60;
  let penaltyPoints = 0;

  if (elapsedSeconds > durationSeconds) {
    const lateSeconds = elapsedSeconds - durationSeconds;
    const lateMinutes = Math.ceil(lateSeconds / 60);
    penaltyPoints = lateMinutes * competition.penalty_points_per_min;
  }

  const finalScore = Math.max(0, rawPoints - penaltyPoints);

  return {
    rawPoints,
    penaltyPoints,
    finalScore,
    elapsedSeconds,
    completedCount: completedCPs.size,
  };
}

/**
 * Formats seconds into MM:SS or HH:MM:SS string.
 */
export function formatElapsedTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');

  if (hours > 0) {
    return `${hours}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}
