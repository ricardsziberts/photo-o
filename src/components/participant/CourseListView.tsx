import React, { useState } from 'react';
import { Checkpoint, Submission } from '../../types';
import { Camera, MapPin, CheckCircle, Search, Filter, Flag } from 'lucide-react';
import { formatDistance, calculateHaversineDistance } from '../../services/geo';

interface CourseListViewProps {
  checkpoints: Checkpoint[];
  submissions: Submission[];
  onSelectCheckpoint: (cp: Checkpoint) => void;
  userLat: number | null;
  userLon: number | null;
  onFinishClick: () => void;
}

export const CourseListView: React.FC<CourseListViewProps> = ({
  checkpoints,
  submissions,
  onSelectCheckpoint,
  userLat,
  userLon,
  onFinishClick,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'unvisited' | 'completed'>('all');

  const submissionMap = new Map<string, Submission>();
  submissions.forEach((s) => submissionMap.set(s.checkpoint_id, s));

  const filteredCheckpoints = checkpoints.filter((cp) => {
    const sub = submissionMap.get(cp.checkpoint_id);
    const matchesSearch =
      cp.checkpoint_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cp.checkpoint_number.toString().includes(searchTerm) ||
      cp.description.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (filterStatus === 'unvisited') return !sub;
    if (filterStatus === 'completed') return !!sub;
    return true;
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6 pb-24">
      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search checkpoints by number or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-800 text-xs">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterStatus === 'all' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            All ({checkpoints.length})
          </button>
          <button
            onClick={() => setFilterStatus('unvisited')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterStatus === 'unvisited' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            To Visit ({checkpoints.length - submissions.length})
          </button>
          <button
            onClick={() => setFilterStatus('completed')}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
              filterStatus === 'completed' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Completed ({submissions.length})
          </button>
        </div>
      </div>

      {/* Grid of Checkpoint Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCheckpoints.map((cp) => {
          const sub = submissionMap.get(cp.checkpoint_id);
          const distanceMeters =
            userLat !== null && userLon !== null
              ? calculateHaversineDistance(userLat, userLon, cp.latitude, cp.longitude)
              : -1;

          return (
            <div
              key={cp.checkpoint_id}
              onClick={() => onSelectCheckpoint(cp)}
              className={`glass-card overflow-hidden border transition-all cursor-pointer hover:border-slate-600 ${
                sub
                  ? 'border-emerald-500/40 bg-slate-900/90'
                  : 'border-slate-800 hover:bg-slate-800/80'
              }`}
            >
              <div className="flex">
                {/* Reference Photo Thumbnail */}
                <div className="w-28 h-28 relative flex-shrink-0 bg-slate-950">
                  {cp.reference_image ? (
                    <img
                      src={cp.reference_image}
                      alt={cp.checkpoint_name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                      <Camera className="w-8 h-8 opacity-40" />
                    </div>
                  )}
                  <span className="absolute top-2 left-2 bg-blue-600 text-white font-extrabold text-xs px-2 py-0.5 rounded-md shadow">
                    CP{cp.checkpoint_number}
                  </span>
                </div>

                {/* Card Content */}
                <div className="p-3 flex-1 flex flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-1 mb-1">
                      <h3 className="font-bold text-white text-sm truncate">{cp.checkpoint_name}</h3>
                      <span className="bg-amber-500/20 text-amber-300 font-extrabold text-xs px-2 py-0.5 rounded-full border border-amber-500/30 flex-shrink-0">
                        {cp.points} pts
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-2 mb-2">{cp.description}</p>
                  </div>

                  {/* Footer status row */}
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/60">
                    <span className="text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-blue-400" />
                      {distanceMeters >= 0 ? formatDistance(distanceMeters) : 'Location locked'}
                    </span>

                    {sub ? (
                      <span className="badge badge-submitted flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {sub.sync_status === 'LOCAL_ONLY' ? 'Local Photo' : 'Submitted'}
                      </span>
                    ) : (
                      <span className="badge badge-not-visited">Not Visited</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Floating Finish Button at Bottom of List */}
      <div className="pt-4 flex justify-center">
        <button
          onClick={onFinishClick}
          className="btn btn-danger btn-lg w-full max-w-md py-4 text-base shadow-xl shadow-red-600/30 flex items-center justify-center gap-2 rounded-2xl"
        >
          <Flag className="w-6 h-6 fill-current" />
          <span>FINISH COMPETITION COURSE</span>
        </button>
      </div>
    </div>
  );
};
