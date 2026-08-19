import React from 'react';
import { Competition, Team, Submission, Checkpoint } from '../../types';
import { calculateDetailedScore, formatElapsedTime } from '../../services/scoring';
import { Trophy, Clock, CheckCircle, ShieldAlert, Award } from 'lucide-react';

interface LeaderboardViewProps {
  competition: Competition | null;
  teams: Team[];
  checkpoints: Checkpoint[];
  submissions: Submission[];
  activeTeamId?: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  competition,
  teams,
  checkpoints,
  submissions,
  activeTeamId,
}) => {
  const cpMap = new Map<string, number>();
  checkpoints.forEach((cp) => cpMap.set(cp.checkpoint_id, cp.points));

  // Compute standings for all teams
  const standings = teams.map((team) => {
    const detailed = competition
      ? calculateDetailedScore(competition, team, submissions, cpMap)
      : { rawPoints: 0, penaltyPoints: 0, finalScore: 0, elapsedSeconds: 0, completedCount: 0 };

    return {
      team,
      detailed,
    };
  });

  // Sort by final score DESC, then by elapsed time ASC (faster finishes rank higher)
  standings.sort((a, b) => {
    if (b.detailed.finalScore !== a.detailed.finalScore) {
      return b.detailed.finalScore - a.detailed.finalScore;
    }
    return a.detailed.elapsedSeconds - b.detailed.elapsedSeconds;
  });

  const isHidden =
    competition?.leaderboard_visibility === 'hidden_until_finish' &&
    activeTeamId &&
    teams.find((t) => t.team_id === activeTeamId)?.status !== 'finished';

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      {/* Header Banner */}
      <div className="glass-panel p-6 text-center space-y-2 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>
        <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
          <Trophy className="w-7 h-7" />
        </div>
        <h2 className="text-2xl font-black text-white tracking-tight">Event Leaderboard</h2>
        <p className="text-sm text-slate-400">
          {competition?.competition_name || 'Photo Rogaine Competition'}
        </p>
      </div>

      {isHidden ? (
        <div className="glass-card p-8 text-center space-y-3 border-amber-500/30">
          <ShieldAlert className="w-12 h-12 text-amber-400 mx-auto" />
          <h3 className="text-lg font-bold text-white">Leaderboard Hidden Until Finish</h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            The event organizer has set standings to stay hidden until your team completes the course. Finish your run to unlock the live rankings!
          </p>
        </div>
      ) : (
        /* Standings Table / Cards */
        <div className="space-y-3">
          {standings.map((item, index) => {
            const rank = index + 1;
            const isSelf = item.team.team_id === activeTeamId;

            return (
              <div
                key={item.team.team_id}
                className={`glass-card p-4 flex items-center gap-4 transition-all border ${
                  isSelf
                    ? 'border-blue-500 bg-blue-950/30 ring-1 ring-blue-500/50'
                    : rank === 1
                    ? 'border-amber-500/50 bg-amber-950/20'
                    : 'border-slate-800'
                }`}
              >
                {/* Rank Badge */}
                <div
                  className={`w-10 h-10 rounded-xl font-black text-lg flex items-center justify-center flex-shrink-0 ${
                    rank === 1
                      ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30'
                      : rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : rank === 3
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {rank === 1 ? <Award className="w-6 h-6" /> : `#${rank}`}
                </div>

                {/* Team Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-base truncate">{item.team.team_name}</h3>
                    {isSelf && (
                      <span className="bg-blue-500/20 text-blue-300 text-[10px] font-bold px-2 py-0.5 rounded border border-blue-500/30">
                        YOU
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-0.5">
                    <span>{item.team.member_count} members</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-amber-400" />
                      {formatElapsedTime(item.detailed.elapsedSeconds)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3 text-emerald-400" />
                      {item.detailed.completedCount} CPs
                    </span>
                  </div>
                </div>

                {/* Score Pill */}
                <div className="text-right flex-shrink-0">
                  <div className="text-xl font-black text-amber-400 leading-none">
                    {item.detailed.finalScore}
                  </div>
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                    Points
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
