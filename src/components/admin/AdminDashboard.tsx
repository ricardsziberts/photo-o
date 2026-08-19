import React, { useState } from 'react';
import { Course, Checkpoint, Competition, Submission, Team } from '../../types';
import { saveCourse, saveCheckpoint, deleteCheckpoint, saveCompetition, saveSubmission, initializeSeedData } from '../../services/db';
import { ShieldCheck, Plus, Trash2, Edit3, MapPin, Camera, Check, X, AlertTriangle, RefreshCw, Eye, Sparkles } from 'lucide-react';
import { formatDistance } from '../../services/geo';

interface AdminDashboardProps {
  courses: Course[];
  checkpoints: Checkpoint[];
  competitions: Competition[];
  teams: Team[];
  submissions: Submission[];
  onRefreshData: () => Promise<void>;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  courses,
  checkpoints,
  competitions,
  teams,
  submissions,
  onRefreshData,
}) => {
  const [activeTab, setActiveTab] = useState<'submissions' | 'checkpoints' | 'competition' | 'courses'>('submissions');

  // Checkpoint Form State
  const [editingCp, setEditingCp] = useState<Partial<Checkpoint> | null>(null);

  // Competition Form State
  const activeComp = competitions[0];
  const [compForm, setCompForm] = useState<Competition>(
    activeComp || {
      competition_id: 'comp-1',
      course_id: courses[0]?.course_id || 'course-riga-old-town',
      competition_name: 'Summer Photo Rogaine 2026',
      duration_minutes: 60,
      penalty_points_per_min: 1,
      min_team_size: 2,
      max_team_size: 5,
      leaderboard_visibility: 'live',
      status: 'active',
    }
  );

  // Course Form State
  const [newCourseName, setNewCourseName] = useState('');
  const [newCourseLoc, setNewCourseLoc] = useState('');

  // Handle Checkpoint Save
  const handleSaveCp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCp || !editingCp.checkpoint_name || !editingCp.course_id) return;

    const cpToSave: Checkpoint = {
      checkpoint_id: editingCp.checkpoint_id || `cp-${Date.now()}`,
      course_id: editingCp.course_id,
      checkpoint_number: Number(editingCp.checkpoint_number || 10),
      checkpoint_name: editingCp.checkpoint_name,
      description: editingCp.description || '',
      latitude: Number(editingCp.latitude || 56.9496),
      longitude: Number(editingCp.longitude || 24.1052),
      validation_radius: Number(editingCp.validation_radius || 40),
      points: Number(editingCp.points || 20),
      reference_image: editingCp.reference_image,
      instructions: editingCp.instructions || '',
    };

    await saveCheckpoint(cpToSave);
    setEditingCp(null);
    await onRefreshData();
  };

  // Handle Submission Validation Override
  const handleUpdateSubmissionStatus = async (
    sub: Submission,
    newStatus: 'VALID' | 'INVALID' | 'REQUIRES_REVIEW'
  ) => {
    const updated: Submission = {
      ...sub,
      validation_status: newStatus,
      validation_method: 'MANUAL_ADMIN',
    };
    await saveSubmission(updated);
    await onRefreshData();
  };

  // Handle Competition Save
  const handleSaveCompetition = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCompetition(compForm);
    await onRefreshData();
    alert('Competition settings updated!');
  };

  // Handle Seed Reset
  const handleResetSeed = async () => {
    if (confirm('Reset database to initial demonstration course & checkpoints?')) {
      await initializeSeedData();
      await onRefreshData();
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      {/* Admin Title & Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 glass-panel p-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-600/30 text-purple-400 flex items-center justify-center border border-purple-500/40">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white leading-tight">Admin Dashboard</h2>
            <p className="text-xs text-slate-400">
              Manage courses, checkpoints, rules, and audit participant photo submissions.
            </p>
          </div>
        </div>

        <button
          onClick={handleResetSeed}
          className="btn btn-outline text-xs py-2 px-3 flex items-center gap-1.5"
        >
          <RefreshCw className="w-4 h-4 text-purple-400" />
          <span>Reset Demo Data</span>
        </button>
      </div>

      {/* Admin Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('submissions')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'submissions'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Submissions Audit ({submissions.length})
        </button>
        <button
          onClick={() => setActiveTab('checkpoints')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'checkpoints'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Checkpoints ({checkpoints.length})
        </button>
        <button
          onClick={() => setActiveTab('competition')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            activeTab === 'competition'
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'bg-slate-900 text-slate-400 hover:text-white'
          }`}
        >
          Competition Rules
        </button>
      </div>

      {/* Tab 1: Submissions Review */}
      {activeTab === 'submissions' && (
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Participant Submissions Audit</h3>

          {submissions.length === 0 ? (
            <div className="glass-card p-8 text-center text-slate-400 text-sm">
              No photo submissions recorded yet. Take a checkpoint photo in Participant mode to review it here!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {submissions.map((sub) => {
                const team = teams.find((t) => t.team_id === sub.team_id);
                const cp = checkpoints.find((c) => c.checkpoint_id === sub.checkpoint_id);

                return (
                  <div
                    key={sub.submission_id}
                    className="glass-card p-4 space-y-3 border border-slate-800"
                  >
                    {/* Side by side images */}
                    <div className="grid grid-cols-2 gap-2 aspect-[4/3] rounded-xl overflow-hidden bg-slate-950">
                      <div className="relative">
                        <img
                          src={sub.photo_url}
                          alt="Submitted Photo"
                          className="w-full h-full object-cover"
                        />
                        <span className="absolute bottom-1.5 left-1.5 bg-slate-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                          Submitted Photo
                        </span>
                      </div>
                      <div className="relative">
                        {cp?.reference_image ? (
                          <img
                            src={cp.reference_image}
                            alt="Reference Landmark"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                            No Ref Image
                          </div>
                        )}
                        <span className="absolute bottom-1.5 left-1.5 bg-slate-950/80 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded">
                          Reference Image
                        </span>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="space-y-1 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">
                          Team: {team?.team_name || sub.team_id}
                        </span>
                        <span className="font-bold text-amber-400">
                          CP{sub.checkpoint_number} - {cp?.checkpoint_name}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-x-2 text-slate-400">
                        <p>Distance: <strong className="text-slate-200">{formatDistance(sub.distance_from_checkpoint)}</strong></p>
                        <p>GPS Acc: <strong className="text-slate-200">±{sub.gps_accuracy}m</strong></p>
                        <p>Capture: <strong className="text-slate-200">{new Date(sub.device_capture_timestamp).toLocaleTimeString()}</strong></p>
                        <p>Sync: <strong className="text-emerald-400">{sub.sync_status}</strong></p>
                      </div>

                      {/* AI verification badge */}
                      {sub.ai_verification && (
                        <div className="mt-2 p-2 bg-purple-950/40 border border-purple-800/60 rounded-lg flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1 text-purple-300 font-semibold">
                            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                            AI Match Score: {Math.round((sub.ai_verification.confidence_score || 0.9) * 100)}%
                          </span>
                          <span className="text-purple-200">
                            Rec: {sub.ai_verification.recommendation}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Validation controls */}
                    <div className="flex items-center gap-2 pt-1 border-t border-slate-800">
                      <span className="text-xs font-bold text-slate-400">Status:</span>
                      <div className="flex-1 flex gap-1">
                        <button
                          onClick={() => handleUpdateSubmissionStatus(sub, 'VALID')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                            sub.validation_status === 'VALID'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" /> Valid
                        </button>
                        <button
                          onClick={() => handleUpdateSubmissionStatus(sub, 'REQUIRES_REVIEW')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                            sub.validation_status === 'REQUIRES_REVIEW'
                              ? 'bg-amber-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <AlertTriangle className="w-3.5 h-3.5" /> Review
                        </button>
                        <button
                          onClick={() => handleUpdateSubmissionStatus(sub, 'INVALID')}
                          className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 ${
                            sub.validation_status === 'INVALID'
                              ? 'bg-red-600 text-white'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Checkpoints Manager */}
      {activeTab === 'checkpoints' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Course Checkpoints</h3>
            <button
              onClick={() =>
                setEditingCp({
                  course_id: courses[0]?.course_id || 'course-riga-old-town',
                  checkpoint_number: (checkpoints.length + 1) * 10,
                  checkpoint_name: '',
                  points: 30,
                  validation_radius: 40,
                  latitude: 56.9496,
                  longitude: 24.1052,
                })
              }
              className="btn btn-primary text-xs py-2 px-3 flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Checkpoint
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {checkpoints.map((cp) => (
              <div key={cp.checkpoint_id} className="glass-card p-4 flex gap-3 border border-slate-800">
                <div className="w-20 h-20 bg-slate-950 rounded-xl overflow-hidden flex-shrink-0">
                  {cp.reference_image ? (
                    <img src={cp.reference_image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Camera className="w-8 h-8 opacity-40 m-auto text-slate-500" />
                  )}
                </div>

                <div className="flex-1 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <strong className="text-white text-sm">CP{cp.checkpoint_number} - {cp.checkpoint_name}</strong>
                    <span className="text-amber-400 font-bold">{cp.points} pts</span>
                  </div>

                  <p className="text-slate-400 line-clamp-2">{cp.description}</p>
                  <p className="text-slate-500">Radius: {cp.validation_radius}m | Lat: {cp.latitude.toFixed(4)}, Lon: {cp.longitude.toFixed(4)}</p>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => setEditingCp(cp)}
                      className="text-blue-400 font-semibold hover:underline flex items-center gap-0.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      onClick={async () => {
                        if (confirm(`Delete CP${cp.checkpoint_number}?`)) {
                          await deleteCheckpoint(cp.checkpoint_id);
                          await onRefreshData();
                        }
                      }}
                      className="text-red-400 font-semibold hover:underline flex items-center gap-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Edit Checkpoint Modal */}
          {editingCp && (
            <div className="modal-overlay">
              <div className="modal-content p-6 max-w-lg">
                <h3 className="text-lg font-bold text-white mb-4">
                  {editingCp.checkpoint_id ? 'Edit Checkpoint' : 'Create Checkpoint'}
                </h3>

                <form onSubmit={handleSaveCp} className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">CP Number</label>
                      <input
                        type="number"
                        required
                        value={editingCp.checkpoint_number || 10}
                        onChange={(e) => setEditingCp({ ...editingCp, checkpoint_number: Number(e.target.value) })}
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Points</label>
                      <input
                        type="number"
                        required
                        value={editingCp.points || 20}
                        onChange={(e) => setEditingCp({ ...editingCp, points: Number(e.target.value) })}
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Checkpoint Name</label>
                    <input
                      type="text"
                      required
                      value={editingCp.checkpoint_name || ''}
                      onChange={(e) => setEditingCp({ ...editingCp, checkpoint_name: e.target.value })}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">Description</label>
                    <textarea
                      rows={2}
                      value={editingCp.description || ''}
                      onChange={(e) => setEditingCp({ ...editingCp, description: e.target.value })}
                      className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Latitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        required
                        value={editingCp.latitude || 56.9496}
                        onChange={(e) => setEditingCp({ ...editingCp, latitude: Number(e.target.value) })}
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Longitude</label>
                      <input
                        type="number"
                        step="0.0001"
                        required
                        value={editingCp.longitude || 24.1052}
                        onChange={(e) => setEditingCp({ ...editingCp, longitude: Number(e.target.value) })}
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">Radius (m)</label>
                      <input
                        type="number"
                        required
                        value={editingCp.validation_radius || 40}
                        onChange={(e) => setEditingCp({ ...editingCp, validation_radius: Number(e.target.value) })}
                        className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingCp(null)}
                      className="btn btn-outline py-2 px-4 text-xs"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="btn btn-primary py-2 px-4 text-xs">
                      Save Checkpoint
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Competition Rules */}
      {activeTab === 'competition' && (
        <form onSubmit={handleSaveCompetition} className="glass-card p-6 max-w-xl space-y-4 text-xs">
          <h3 className="text-lg font-bold text-white mb-2">Competition Configuration</h3>

          <div>
            <label className="block text-slate-300 font-bold mb-1">Event Name</label>
            <input
              type="text"
              value={compForm.competition_name}
              onChange={(e) => setCompForm({ ...compForm, competition_name: e.target.value })}
              className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-bold mb-1">Max Duration (Mins)</label>
              <input
                type="number"
                value={compForm.duration_minutes}
                onChange={(e) => setCompForm({ ...compForm, duration_minutes: Number(e.target.value) })}
                className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-bold mb-1">Late Penalty (Pts/Min)</label>
              <input
                type="number"
                value={compForm.penalty_points_per_min}
                onChange={(e) => setCompForm({ ...compForm, penalty_points_per_min: Number(e.target.value) })}
                className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1">Leaderboard Visibility Mode</label>
            <select
              value={compForm.leaderboard_visibility}
              onChange={(e) => setCompForm({ ...compForm, leaderboard_visibility: e.target.value as any })}
              className="w-full p-2.5 bg-slate-900 border border-slate-700 rounded-lg text-white"
            >
              <option value="live">Live Real-time Standings</option>
              <option value="hidden_until_finish">Hidden Until Team Finishes</option>
              <option value="published_after">Published Only After Event</option>
            </select>
          </div>

          <div className="pt-2">
            <button type="submit" className="btn btn-primary py-3 px-6 text-sm font-bold">
              Save Rules
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
