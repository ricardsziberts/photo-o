import React from 'react';
import { Checkpoint, Submission, Team } from '../types';
import { X, Camera, MapPin, CheckCircle, Clock, AlertTriangle, ShieldCheck } from 'lucide-react';
import { formatDistance, calculateHaversineDistance } from '../services/geo';

interface CheckpointModalProps {
  checkpoint: Checkpoint;
  submission?: Submission;
  team: Team;
  userLat: number | null;
  userLon: number | null;
  onClose: () => void;
  onLaunchCamera: () => void;
}

export const CheckpointModal: React.FC<CheckpointModalProps> = ({
  checkpoint,
  submission,
  team,
  userLat,
  userLon,
  onClose,
  onLaunchCamera,
}) => {
  const distanceMeters =
    userLat !== null && userLon !== null
      ? calculateHaversineDistance(userLat, userLon, checkpoint.latitude, checkpoint.longitude)
      : -1;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        {/* Top Image / Header */}
        <div className="relative aspect-video bg-slate-900 overflow-hidden">
          {checkpoint.reference_image ? (
            <img
              src={checkpoint.reference_image}
              alt={checkpoint.checkpoint_name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-blue-900 to-indigo-950 text-slate-400">
              <Camera className="w-12 h-12 opacity-40" />
            </div>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-slate-950/70 backdrop-blur-md flex items-center justify-center text-white border border-white/20"
          >
            <X className="w-5 h-5" />
          </button>

          {/* CP Badge Overlay */}
          <div className="absolute bottom-3 left-3 flex items-center gap-2">
            <span className="bg-blue-600 text-white font-extrabold px-3 py-1 rounded-xl text-sm shadow-md">
              CP{checkpoint.checkpoint_number}
            </span>
            <span className="bg-amber-500 text-slate-950 font-bold px-3 py-1 rounded-xl text-sm shadow-md">
              {checkpoint.points} PTS
            </span>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4">
          <div>
            <h2 className="text-xl font-bold text-white mb-1">{checkpoint.checkpoint_name}</h2>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              <span>
                GPS: {checkpoint.latitude.toFixed(4)}, {checkpoint.longitude.toFixed(4)}
              </span>
              <span>•</span>
              <span>Radius: {checkpoint.validation_radius}m</span>
              {distanceMeters >= 0 && (
                <>
                  <span>•</span>
                  <span className="text-emerald-400 font-semibold">
                    ~{formatDistance(distanceMeters)} away
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 text-sm text-slate-200">
            <p className="font-medium text-slate-300 mb-1">Description:</p>
            <p>{checkpoint.description}</p>
            {checkpoint.instructions && (
              <div className="mt-2 pt-2 border-t border-slate-800 text-xs text-amber-300 font-medium">
                💡 <span className="underline">Tip:</span> {checkpoint.instructions}
              </div>
            )}
          </div>

          {/* Existing Submission Status if photographed */}
          {submission && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex items-center gap-3">
              <img
                src={submission.photo_url}
                alt="Submitted proof"
                className="w-16 h-16 rounded-lg object-cover border border-slate-700"
              />
              <div className="flex-1 text-xs">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">Submitted Photo</span>
                  <span
                    className={`px-2 py-0.5 rounded font-bold uppercase ${
                      submission.sync_status === 'LOCAL_ONLY'
                        ? 'bg-amber-500/20 text-amber-300'
                        : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {submission.sync_status}
                  </span>
                </div>
                <div className="text-slate-400 space-y-0.5">
                  <p>Taken: {new Date(submission.device_capture_timestamp).toLocaleTimeString()}</p>
                  <p>Distance from CP: {formatDistance(submission.distance_from_checkpoint)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="pt-2">
            <button
              onClick={onLaunchCamera}
              className="btn btn-primary btn-lg w-full py-4 text-base shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"
            >
              <Camera className="w-6 h-6" />
              <span>{submission ? 'RETAKE CHECKPOINT PHOTO' : 'TAKE CHECKPOINT PHOTO'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
