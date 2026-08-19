import React, { useEffect, useState } from 'react';
import { Camera, Map, List, Trophy, ShieldCheck, Wifi, WifiOff, RefreshCw, Clock } from 'lucide-react';
import { Team, SyncStatus } from '../types';
import { syncManager, SyncState } from '../services/sync';
import { formatElapsedTime } from '../services/scoring';

interface HeaderProps {
  activeTab: 'map' | 'list' | 'leaderboard' | 'admin' | 'register';
  setActiveTab: (tab: 'map' | 'list' | 'leaderboard' | 'admin' | 'register') => void;
  activeTeam: Team | null;
  totalPoints: number;
  completedCount: number;
  totalCheckpoints: number;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeTeam,
  totalPoints,
  completedCount,
  totalCheckpoints,
}) => {
  const [syncState, setSyncState] = useState<SyncState>({
    isOnline: true,
    pendingCount: 0,
    isSyncing: false,
    lastSyncedAt: null,
  });

  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  // Subscribe to sync state updates
  useEffect(() => {
    const unsubscribe = syncManager.subscribe(setSyncState);
    return () => unsubscribe();
  }, []);

  // Timer loop for active team
  useEffect(() => {
    if (!activeTeam || !activeTeam.start_time || activeTeam.status === 'finished') {
      return;
    }

    const updateTimer = () => {
      const startMs = new Date(activeTeam.start_time!).getTime();
      const nowMs = Date.now();
      const seconds = Math.max(0, Math.floor((nowMs - startMs) / 1000));
      setElapsedSeconds(seconds);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [activeTeam]);

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 text-white px-3 py-2.5">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
        {/* Brand & Team Badge */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/30">
            <Camera className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-bold text-base leading-tight tracking-tight text-white">PhotoRogaine</h1>
              {activeTeam && (
                <span className="text-[10px] bg-blue-500/20 text-blue-300 font-medium px-1.5 py-0.5 rounded border border-blue-500/30">
                  {activeTeam.team_name}
                </span>
              )}
            </div>
            {activeTeam && activeTeam.start_time && activeTeam.status === 'active' && (
              <div className="flex items-center gap-1 text-xs text-amber-400 font-semibold mt-0.5">
                <Clock className="w-3 h-3 animate-pulse" />
                <span>{formatElapsedTime(elapsedSeconds)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Live Score & Sync Status */}
        {activeTeam && (
          <div className="flex items-center gap-2">
            {/* Score pill */}
            <div className="bg-slate-800/90 border border-slate-700/80 rounded-xl px-2.5 py-1 text-right">
              <div className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Score</div>
              <div className="text-sm font-black text-amber-400 leading-none">
                {totalPoints} <span className="text-[11px] font-normal text-slate-300">pts</span>
              </div>
            </div>

            {/* Sync Pill */}
            <button
              onClick={() => syncManager.syncPendingSubmissions()}
              title={syncState.isOnline ? 'Online - Click to force sync' : 'Offline Mode'}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold border transition-all ${
                !syncState.isOnline
                  ? 'bg-amber-950/40 text-amber-400 border-amber-800/60'
                  : syncState.pendingCount > 0
                  ? 'bg-blue-950/40 text-blue-400 border-blue-800/60'
                  : 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60'
              }`}
            >
              {syncState.isSyncing ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : !syncState.isOnline ? (
                <WifiOff className="w-3.5 h-3.5" />
              ) : (
                <Wifi className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {syncState.isSyncing
                  ? 'Syncing...'
                  : !syncState.isOnline
                  ? 'Offline'
                  : syncState.pendingCount > 0
                  ? `${syncState.pendingCount} Local`
                  : 'Synced'}
              </span>
            </button>
          </div>
        )}

        {/* Main Navigation Tabs */}
        <nav className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700">
          <button
            onClick={() => setActiveTab('map')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'map'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Map</span>
          </button>
          <button
            onClick={() => setActiveTab('list')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'list'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Checkpoints</span>
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'leaderboard'
                ? 'bg-blue-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Results</span>
          </button>
          <button
            onClick={() => setActiveTab('admin')}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === 'admin'
                ? 'bg-purple-600 text-white font-semibold shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Admin</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
