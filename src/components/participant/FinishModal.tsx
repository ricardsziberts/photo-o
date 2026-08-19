import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Competition, Team, Submission, Checkpoint } from '../../types';
import { calculateDetailedScore, formatElapsedTime } from '../../services/scoring';
import { Flag, Trophy, Clock, AlertTriangle, CheckCircle, ArrowRight } from 'lucide-react';

interface FinishModalProps {
  team: Team;
  competition: Competition;
  checkpoints: Checkpoint[];
  submissions: Submission[];
  onConfirmFinish: (finishedTeam: Team) => void;
  onClose: () => void;
}

export const FinishModal: React.FC<FinishModalProps> = ({
  team,
  competition,
  checkpoints,
  submissions,
  onConfirmFinish,
  onClose,
}) => {
  const [confirmed, setConfirmed] = useState<boolean>(team.status === 'finished');

  const cpMap = new Map<string, number>();
  checkpoints.forEach((cp) => cpMap.set(cp.checkpoint_id, cp.points));

  const detailedScore = calculateDetailedScore(competition, team, submissions, cpMap);

  const handleFinish = () => {
    const finishTimeIso = new Date().toISOString();
    const updatedTeam: Team = {
      ...team,
      finish_time: finishTimeIso,
      status: 'finished',
    };

    setConfirmed(true);
    onConfirmFinish(updatedTeam);

    // Fire celebration confetti!
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content p-6 max-w-lg">
        {!confirmed ? (
          /* Confirmation Screen */
          <div className="text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-red-500/20 text-red-400 flex items-center justify-center border border-red-500/30">
              <Flag className="w-8 h-8 fill-current" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-white">Finish Course?</h2>
              <p className="text-sm text-slate-400 mt-1">
                Are you sure you want to stop your competition timer and lock your submissions?
              </p>
            </div>

            <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs text-left space-y-2">
              <div className="flex justify-between text-slate-300">
                <span>Completed Checkpoints:</span>
                <strong className="text-white">{detailedScore.completedCount} / {checkpoints.length}</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Current Elapsed Time:</span>
                <strong className="text-amber-400">{formatElapsedTime(detailedScore.elapsedSeconds)}</strong>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Raw Checkpoint Score:</span>
                <strong className="text-emerald-400">{detailedScore.rawPoints} pts</strong>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={onClose}
                className="btn btn-outline flex-1 py-3 text-sm"
              >
                Keep Playing
              </button>
              <button
                onClick={handleFinish}
                className="btn btn-danger flex-1 py-3 text-sm font-bold shadow-lg shadow-red-600/30"
              >
                Yes, Finish Now
              </button>
            </div>
          </div>
        ) : (
          /* Final Summary Screen */
          <div className="space-y-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 shadow-xl shadow-amber-500/30">
              <Trophy className="w-9 h-9" />
            </div>

            <div>
              <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Course Completed</span>
              <h2 className="text-2xl font-black text-white mt-0.5">{team.team_name}</h2>
              <p className="text-xs text-slate-400">Team Code: {team.access_code}</p>
            </div>

            {/* Main Final Score Display */}
            <div className="glass-panel p-6 border-amber-500/40 bg-gradient-to-b from-amber-950/20 to-slate-900">
              <span className="text-xs uppercase tracking-wider font-semibold text-slate-400">Final Official Score</span>
              <div className="text-4xl font-black text-amber-400 glow-gold my-1">
                {detailedScore.finalScore} <span className="text-lg font-bold text-slate-300">PTS</span>
              </div>

              {detailedScore.penaltyPoints > 0 && (
                <div className="inline-flex items-center gap-1 bg-red-950/60 border border-red-800 text-red-300 px-3 py-1 rounded-full text-xs font-semibold mt-2">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Includes -{detailedScore.penaltyPoints} pts late penalty
                </div>
              )}
            </div>

            {/* Detailed Stats Grid */}
            <div className="grid grid-cols-2 gap-3 text-left text-xs">
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Checkpoints Visited</span>
                <span className="font-bold text-base text-white">
                  {detailedScore.completedCount} / {checkpoints.length}
                </span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Total Elapsed Time</span>
                <span className="font-bold text-base text-amber-400">
                  {formatElapsedTime(detailedScore.elapsedSeconds)}
                </span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Start Time</span>
                <span className="font-medium text-slate-200">
                  {team.start_time ? new Date(team.start_time).toLocaleTimeString() : 'N/A'}
                </span>
              </div>
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800">
                <span className="text-slate-400 block mb-0.5">Finish Time</span>
                <span className="font-medium text-slate-200">
                  {team.finish_time ? new Date(team.finish_time).toLocaleTimeString() : 'N/A'}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="btn btn-primary btn-lg w-full py-3.5 text-base shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"
            >
              <span>View Leaderboard</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
