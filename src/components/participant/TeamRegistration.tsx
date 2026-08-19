import React, { useState } from 'react';
import { Course, Competition, Team } from '../../types';
import { Users, Play, Plus, Trash2, Shield, Sparkles } from 'lucide-react';

interface TeamRegistrationProps {
  courses: Course[];
  activeCompetition: Competition | null;
  onRegisterTeam: (team: Team) => void;
}

export const TeamRegistration: React.FC<TeamRegistrationProps> = ({
  courses,
  activeCompetition,
  onRegisterTeam,
}) => {
  const [teamName, setTeamName] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    activeCompetition?.course_id || courses[0]?.course_id || ''
  );

  const minMembers = activeCompetition?.min_team_size || 2;
  const maxMembers = activeCompetition?.max_team_size || 5;

  const [members, setMembers] = useState<string[]>(['Runner 1', 'Runner 2']);
  const [error, setError] = useState<string | null>(null);

  const handleAddMember = () => {
    if (members.length < maxMembers) {
      setMembers([...members, `Runner ${members.length + 1}`]);
    }
  };

  const handleRemoveMember = (index: number) => {
    if (members.length > minMembers) {
      setMembers(members.filter((_, i) => i !== index));
    }
  };

  const handleMemberChange = (index: number, val: string) => {
    const updated = [...members];
    updated[index] = val;
    setMembers(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) {
      setError('Please enter a team name');
      return;
    }

    const uniqueCode = `TEAM-${Math.floor(1000 + Math.random() * 9000)}`;

    const newTeam: Team = {
      team_id: `team-${Date.now()}`,
      competition_id: activeCompetition?.competition_id || 'comp-default',
      team_name: teamName.trim(),
      member_count: members.length,
      members: members.map((m) => m.trim() || 'Participant'),
      access_code: uniqueCode,
      start_time: new Date().toISOString(),
      status: 'active',
    };

    onRegisterTeam(newTeam);
  };

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="glass-panel p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-xl shadow-blue-500/30">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-white">Create Your Team</h2>
          <p className="text-sm text-slate-400">
            Register your team to start the self-service photo orienteering game.
          </p>
        </div>

        {activeCompetition && (
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex items-center justify-between text-xs text-slate-300">
            <div>
              <span className="text-slate-400">Event:</span>{' '}
              <strong className="text-white">{activeCompetition.competition_name}</strong>
            </div>
            <div className="text-amber-400 font-semibold">
              ⏱️ {activeCompetition.duration_minutes} Mins Max
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 bg-red-950/60 border border-red-800 text-red-300 rounded-xl text-xs font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Team Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Amber Explorers"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 text-base"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
              Select Course
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-blue-500 text-sm"
            >
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_name} ({c.location})
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Team Members ({members.length} / {maxMembers})
              </label>
              {members.length < maxMembers && (
                <button
                  type="button"
                  onClick={handleAddMember}
                  className="text-xs text-blue-400 font-semibold hover:underline flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Member
                </button>
              )}
            </div>

            <div className="space-y-2">
              {members.map((member, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={member}
                    onChange={(e) => handleMemberChange(idx, e.target.value)}
                    placeholder={`Member ${idx + 1} Name`}
                    className="flex-1 px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
                  />
                  {members.length > minMembers && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(idx)}
                      className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3">
            <button
              type="submit"
              className="btn btn-primary btn-lg w-full py-4 text-lg shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>START COMPETITION TIMER</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
