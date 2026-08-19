import React, { useEffect, useState } from 'react';
import { Course, Checkpoint, Competition, Team, Submission } from './types';
import {
  initializeSeedData,
  getCourses,
  getCheckpointsForCourse,
  getCompetitions,
  getTeamsForCompetition,
  getSubmissionsForTeam,
  getAllSubmissions,
  saveSubmission,
  saveTeam,
} from './services/db';
import { syncManager } from './services/sync';
import { Header } from './components/Header';
import { TeamRegistration } from './components/participant/TeamRegistration';
import { CourseMapView } from './components/participant/CourseMapView';
import { CourseListView } from './components/participant/CourseListView';
import { CheckpointModal } from './components/CheckpointModal';
import { CameraModal } from './components/CameraModal';
import { FinishModal } from './components/participant/FinishModal';
import { LeaderboardView } from './components/leaderboard/LeaderboardView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { calculateDetailedScore } from './services/scoring';

export const App: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);

  // App Data
  const [courses, setCourses] = useState<Course[]>([]);
  const [checkpoints, setCheckpoints] = useState<Checkpoint[]>([]);
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Active User / Team State
  const [activeTeam, setActiveTeam] = useState<Team | null>(null);

  // Navigation state
  const [activeTab, setActiveTab] = useState<'map' | 'list' | 'leaderboard' | 'admin' | 'register'>('map');

  // Modals state
  const [selectedCheckpoint, setSelectedCheckpoint] = useState<Checkpoint | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isFinishOpen, setIsFinishOpen] = useState<boolean>(false);

  // User Live Geolocation
  const [userLat, setUserLat] = useState<number | null>(null);
  const [userLon, setUserLon] = useState<number | null>(null);

  // Load & Refresh Database Data
  const loadData = async () => {
    try {
      await initializeSeedData();

      const loadedCourses = await getCourses();
      setCourses(loadedCourses);

      const activeCourse = loadedCourses[0];
      if (activeCourse) {
        const loadedCPs = await getCheckpointsForCourse(activeCourse.course_id);
        setCheckpoints(loadedCPs);
      }

      const loadedComps = await getCompetitions();
      setCompetitions(loadedComps);

      const activeComp = loadedComps[0];
      if (activeComp) {
        const loadedTeams = await getTeamsForCompetition(activeComp.competition_id);
        setTeams(loadedTeams);

        // Restore active team from local memory or pick first active team
        const savedTeamId = localStorage.getItem('active_team_id');
        let currentTeam = loadedTeams.find((t) => t.team_id === savedTeamId);
        if (!currentTeam && loadedTeams.length > 0) {
          currentTeam = loadedTeams[0];
        }
        if (currentTeam) {
          setActiveTeam(currentTeam);
        } else {
          setActiveTab('register');
        }
      }

      const loadedSubmissions = await getAllSubmissions();
      setSubmissions(loadedSubmissions);
    } catch (e) {
      console.error('Failed to load database:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Track continuous Geolocation
  useEffect(() => {
    if ('geolocation' in navigator) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          setUserLat(pos.coords.latitude);
          setUserLon(pos.coords.longitude);
        },
        (err) => console.warn('App geolocation error:', err),
        { enableHighAccuracy: true, maximumAge: 5000 }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  // Handle Team Registration
  const handleRegisterTeam = async (newTeam: Team) => {
    await saveTeam(newTeam);
    localStorage.setItem('active_team_id', newTeam.team_id);
    setActiveTeam(newTeam);
    await loadData();
    setActiveTab('map');
  };

  // Handle Photo Submission
  const handlePhotoCaptured = async (newSubmission: Submission) => {
    await saveSubmission(newSubmission);
    setIsCameraOpen(false);
    setSelectedCheckpoint(null);

    // Refresh pending count for sync engine
    await syncManager.refreshPendingCount();
    await loadData();
  };

  // Handle Team Finish Confirmation
  const handleConfirmFinish = async (finishedTeam: Team) => {
    await saveTeam(finishedTeam);
    setActiveTeam(finishedTeam);
    await loadData();
  };

  // Compute live score for active team
  const cpPointsMap = new Map<string, number>();
  checkpoints.forEach((cp) => cpPointsMap.set(cp.checkpoint_id, cp.points));

  const activeCompetition = competitions[0] || null;

  const scoreDetails =
    activeTeam && activeCompetition
      ? calculateDetailedScore(activeCompetition, activeTeam, submissions, cpPointsMap)
      : { rawPoints: 0, penaltyPoints: 0, finalScore: 0, elapsedSeconds: 0, completedCount: 0 };

  // Filter submissions for active team
  const activeTeamSubmissions = submissions.filter(
    (s) => s.team_id === activeTeam?.team_id
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm font-semibold text-slate-400">Loading Photo Rogaine App...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      {/* Header Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeTeam={activeTeam}
        totalPoints={scoreDetails.finalScore}
        completedCount={scoreDetails.completedCount}
        totalCheckpoints={checkpoints.length}
      />

      {/* Main View Switcher */}
      <main className="flex-1">
        {activeTab === 'register' && (
          <TeamRegistration
            courses={courses}
            activeCompetition={activeCompetition}
            onRegisterTeam={handleRegisterTeam}
          />
        )}

        {activeTab === 'map' && (
          <CourseMapView
            checkpoints={checkpoints}
            submissions={activeTeamSubmissions}
            onSelectCheckpoint={(cp) => setSelectedCheckpoint(cp)}
            userLat={userLat}
            userLon={userLon}
            onFinishClick={() => setIsFinishOpen(true)}
          />
        )}

        {activeTab === 'list' && (
          <CourseListView
            checkpoints={checkpoints}
            submissions={activeTeamSubmissions}
            onSelectCheckpoint={(cp) => setSelectedCheckpoint(cp)}
            userLat={userLat}
            userLon={userLon}
            onFinishClick={() => setIsFinishOpen(true)}
          />
        )}

        {activeTab === 'leaderboard' && (
          <LeaderboardView
            competition={activeCompetition}
            teams={teams}
            checkpoints={checkpoints}
            submissions={submissions}
            activeTeamId={activeTeam?.team_id}
          />
        )}

        {activeTab === 'admin' && (
          <AdminDashboard
            courses={courses}
            checkpoints={checkpoints}
            competitions={competitions}
            teams={teams}
            submissions={submissions}
            onRefreshData={loadData}
          />
        )}
      </main>

      {/* Checkpoint Detail Modal */}
      {selectedCheckpoint && activeTeam && (
        <CheckpointModal
          checkpoint={selectedCheckpoint}
          submission={activeTeamSubmissions.find((s) => s.checkpoint_id === selectedCheckpoint.checkpoint_id)}
          team={activeTeam}
          userLat={userLat}
          userLon={userLon}
          onClose={() => setSelectedCheckpoint(null)}
          onLaunchCamera={() => setIsCameraOpen(true)}
        />
      )}

      {/* In-App Camera Viewfinder Modal */}
      {isCameraOpen && selectedCheckpoint && activeTeam && activeCompetition && (
        <CameraModal
          checkpoint={selectedCheckpoint}
          team={activeTeam}
          courseId={activeCompetition.course_id}
          competitionId={activeCompetition.competition_id}
          onClose={() => setIsCameraOpen(false)}
          onPhotoCaptured={handlePhotoCaptured}
        />
      )}

      {/* Finish Competition Modal */}
      {isFinishOpen && activeTeam && activeCompetition && (
        <FinishModal
          team={activeTeam}
          competition={activeCompetition}
          checkpoints={checkpoints}
          submissions={submissions}
          onConfirmFinish={handleConfirmFinish}
          onClose={() => setIsFinishOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
