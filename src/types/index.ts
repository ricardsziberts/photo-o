export type UserRole = 'participant' | 'admin';

export interface User {
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Checkpoint {
  checkpoint_id: string;
  course_id: string;
  checkpoint_number: number;
  checkpoint_name: string;
  description: string;
  latitude: number;
  longitude: number;
  validation_radius: number; // in meters (e.g. 30, 50, 100)
  points: number;
  reference_image?: string; // Base64 or URL
  instructions?: string;
}

export interface Course {
  course_id: string;
  course_name: string;
  description: string;
  location: string;
  created_at: string;
  archived?: boolean;
}

export type LeaderboardVisibility = 'live' | 'hidden_until_finish' | 'published_after';
export type CompetitionStatus = 'draft' | 'active' | 'completed';

export interface Competition {
  competition_id: string;
  course_id: string;
  competition_name: string;
  duration_minutes: number; // e.g. 120
  penalty_points_per_min: number; // e.g. 1
  min_team_size: number;
  max_team_size: number;
  leaderboard_visibility: LeaderboardVisibility;
  status: CompetitionStatus;
  start_time?: string; // ISO
  end_time?: string; // ISO
}

export type TeamStatus = 'registered' | 'active' | 'finished';

export interface Team {
  team_id: string;
  competition_id: string;
  team_name: string;
  member_count: number;
  members: string[];
  access_code: string;
  start_time?: string; // ISO timestamp when game started
  finish_time?: string; // ISO timestamp when team pressed finish
  status: TeamStatus;
}

export type ValidationStatus = 'VALID' | 'OUTSIDE_RADIUS' | 'GPS_UNAVAILABLE' | 'REQUIRES_REVIEW' | 'INVALID';
export type ValidationMethod = 'AUTOMATIC_GPS' | 'MANUAL_ADMIN' | 'AI_PENDING';
export type SyncStatus = 'LOCAL_ONLY' | 'UPLOADING' | 'SUBMITTED' | 'SYNCHRONIZED';

export interface AIVerificationPayload {
  confidence_score?: number;
  detected_landmark?: string;
  similarity_score?: number;
  faces_detected?: number;
  recommendation?: 'AUTO_ACCEPT' | 'MANUAL_REVIEW' | 'REJECT';
}

export interface Submission {
  submission_id: string;
  team_id: string;
  competition_id: string;
  course_id: string;
  checkpoint_id: string;
  checkpoint_number: number;
  photo_url: string; // Base64 or Blob URL
  thumbnail_url?: string;
  device_capture_timestamp: string; // ISO
  exif_timestamp?: string;
  server_upload_timestamp?: string; // ISO
  latitude: number;
  longitude: number;
  gps_accuracy?: number; // in meters
  distance_from_checkpoint: number; // in meters
  validation_status: ValidationStatus;
  validation_method: ValidationMethod;
  sync_status: SyncStatus;
  admin_notes?: string;
  ai_verification?: AIVerificationPayload;
}

export interface Result {
  result_id: string;
  team_id: string;
  team_name: string;
  competition_id: string;
  checkpoint_points: number;
  penalty_points: number;
  final_score: number;
  elapsed_time_seconds: number;
  completed_checkpoints_count: number;
  ranking?: number;
  finished_at: string;
}

export interface GeoLocationState {
  latitude: number | null;
  longitude: number | null;
  accuracy: number | null;
  error: string | null;
  loading: boolean;
}
