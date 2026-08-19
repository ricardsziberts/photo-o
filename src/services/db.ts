import { openDB, IDBPDatabase } from 'idb';
import { Course, Checkpoint, Competition, Team, Submission, Result } from '../types';

const DB_NAME = 'photo_rogaine_db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase> | null = null;

export function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Courses store
        if (!db.objectStoreNames.contains('courses')) {
          const courseStore = db.createObjectStore('courses', { keyPath: 'course_id' });
          courseStore.createIndex('by-archived', 'archived');
        }

        // Checkpoints store
        if (!db.objectStoreNames.contains('checkpoints')) {
          const cpStore = db.createObjectStore('checkpoints', { keyPath: 'checkpoint_id' });
          cpStore.createIndex('by-course', 'course_id');
        }

        // Competitions store
        if (!db.objectStoreNames.contains('competitions')) {
          db.createObjectStore('competitions', { keyPath: 'competition_id' });
        }

        // Teams store
        if (!db.objectStoreNames.contains('teams')) {
          const teamStore = db.createObjectStore('teams', { keyPath: 'team_id' });
          teamStore.createIndex('by-competition', 'competition_id');
        }

        // Submissions store
        if (!db.objectStoreNames.contains('submissions')) {
          const subStore = db.createObjectStore('submissions', { keyPath: 'submission_id' });
          subStore.createIndex('by-team', 'team_id');
          subStore.createIndex('by-checkpoint', 'checkpoint_id');
          subStore.createIndex('by-sync', 'sync_status');
        }

        // Results store
        if (!db.objectStoreNames.contains('results')) {
          const resStore = db.createObjectStore('results', { keyPath: 'result_id' });
          resStore.createIndex('by-competition', 'competition_id');
        }
      },
    });
  }
  return dbPromise;
}

// SVG helper to create visual landmark reference photos
function createSvgDataUrl(title: string, color1: string, color2: string, iconSymbol: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}" />
        <stop offset="100%" stop-color="${color2}" />
      </linearGradient>
    </defs>
    <rect width="600" height="400" fill="url(#g)" />
    <circle cx="300" cy="180" r="80" fill="rgba(255,255,255,0.15)" stroke="rgba(255,255,255,0.4)" stroke-width="4"/>
    <text x="300" y="195" font-family="system-ui, sans-serif" font-size="64" text-anchor="middle" fill="#ffffff">${iconSymbol}</text>
    <rect x="40" y="300" width="520" height="70" rx="12" fill="rgba(0,0,0,0.4)" backdrop-filter="blur(8px)" />
    <text x="300" y="342" font-family="system-ui, sans-serif" font-weight="bold" font-size="24" text-anchor="middle" fill="#ffffff">${title}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// Sample Seed Data
export const SEED_COURSE: Course = {
  course_id: 'course-riga-old-town',
  course_name: 'Riga Old Town Heritage Rogaine',
  description: 'Explore historical landmarks, medieval towers, cobblestone plazas, and scenic riverfront vistas.',
  location: 'Riga Old Town, Latvia',
  created_at: new Date().toISOString(),
  archived: false,
};

export const SEED_CHECKPOINTS: Checkpoint[] = [
  {
    checkpoint_id: 'cp-10',
    course_id: 'course-riga-old-town',
    checkpoint_number: 10,
    checkpoint_name: 'St. Peter Church Spire',
    description: 'Take a team selfie with the iconic 123-meter church spire clearly visible in the background.',
    latitude: 56.9475,
    longitude: 24.1094,
    validation_radius: 50,
    points: 10,
    reference_image: createSvgDataUrl('CP10 - St. Peter Church', '#1e3a8a', '#3b82f6', '⛪'),
    instructions: 'Stand on the wooden viewing platform near Skārņu street.',
  },
  {
    checkpoint_id: 'cp-20',
    course_id: 'course-riga-old-town',
    checkpoint_number: 20,
    checkpoint_name: 'House of the Blackheads',
    description: 'Capture your team in front of the ornate Dutch Renaissance façade on Town Hall Square.',
    latitude: 56.9472,
    longitude: 24.1067,
    validation_radius: 40,
    points: 20,
    reference_image: createSvgDataUrl('CP20 - Blackheads House', '#7c2d12', '#ea580c', '🏛️'),
    instructions: 'Include St. Roland statue or the main doorway in your photo frame.',
  },
  {
    checkpoint_id: 'cp-30',
    course_id: 'course-riga-old-town',
    checkpoint_number: 30,
    checkpoint_name: 'Swedish Gate',
    description: 'Photograph the historic 1698 city gate built directly into the ancient Riga town wall.',
    latitude: 56.9514,
    longitude: 24.1072,
    validation_radius: 30,
    points: 30,
    reference_image: createSvgDataUrl('CP30 - Swedish Gate', '#065f46', '#10b981', '🚪'),
    instructions: 'Pass under the archway and ensure all team members pose together.',
  },
  {
    checkpoint_id: 'cp-40',
    course_id: 'course-riga-old-town',
    checkpoint_number: 40,
    checkpoint_name: 'Three Brothers Dwellings',
    description: 'Take a photograph outside the oldest complex of stone residential houses in Riga (Mazā Pils street).',
    latitude: 56.9503,
    longitude: 24.1044,
    validation_radius: 35,
    points: 40,
    reference_image: createSvgDataUrl('CP40 - Three Brothers', '#581c87', '#a855f7', '🏠'),
    instructions: 'Ensure all three historic facades (gothic to baroque) appear in the frame.',
  },
  {
    checkpoint_id: 'cp-50',
    course_id: 'course-riga-old-town',
    checkpoint_number: 50,
    checkpoint_name: 'Powder Tower',
    description: 'Photograph the massive cylindrical red brick gunpowder storage tower on Smilšu street.',
    latitude: 56.9511,
    longitude: 24.1092,
    validation_radius: 50,
    points: 50,
    reference_image: createSvgDataUrl('CP50 - Powder Tower', '#991b1b', '#ef4444', '🏰'),
    instructions: 'Look for the cannonballs embedded in the ivy-covered brickwork.',
  },
  {
    checkpoint_id: 'cp-60',
    course_id: 'course-riga-old-town',
    checkpoint_number: 60,
    checkpoint_name: 'Cat House Rooftop Sculpture',
    description: 'Locate the bronze cat sculptures atop the turrets on Meistaru street and take a team photo.',
    latitude: 56.9497,
    longitude: 24.1083,
    validation_radius: 40,
    points: 60,
    reference_image: createSvgDataUrl('CP60 - Cat House', '#854d0e', '#eab308', '🐈'),
    instructions: 'Point towards the roof cats while taking your team photo.',
  },
];

export const SEED_COMPETITION: Competition = {
  competition_id: 'comp-summer-rogaine-2026',
  course_id: 'course-riga-old-town',
  competition_name: 'Summer City Photo Rogaine 2026',
  duration_minutes: 60,
  penalty_points_per_min: 1,
  min_team_size: 2,
  max_team_size: 5,
  leaderboard_visibility: 'live',
  status: 'active',
  start_time: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
};

export const SEED_TEAMS: Team[] = [
  {
    team_id: 'team-amber-runners',
    competition_id: 'comp-summer-rogaine-2026',
    team_name: 'Amber Runners',
    member_count: 3,
    members: ['Alex', 'Elīna', 'Janis'],
    access_code: 'AMBER26',
    start_time: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    status: 'active',
  },
  {
    team_id: 'team-city-navigators',
    competition_id: 'comp-summer-rogaine-2026',
    team_name: 'City Navigators',
    member_count: 2,
    members: ['Māris', 'Zane'],
    access_code: 'NAV2026',
    start_time: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    finish_time: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    status: 'finished',
  },
];

/**
 * Seed initial data if database is empty.
 */
export async function initializeSeedData(): Promise<void> {
  const db = await getDB();
  const existingCourses = await db.getAll('courses');

  if (existingCourses.length === 0) {
    console.log('Seeding initial photo rogaine database...');
    const tx = db.transaction(
      ['courses', 'checkpoints', 'competitions', 'teams'],
      'readwrite'
    );

    await tx.objectStore('courses').put(SEED_COURSE);

    for (const cp of SEED_CHECKPOINTS) {
      await tx.objectStore('checkpoints').put(cp);
    }

    await tx.objectStore('competitions').put(SEED_COMPETITION);

    for (const tm of SEED_TEAMS) {
      await tx.objectStore('teams').put(tm);
    }

    await tx.done;
    console.log('Seed data initialized successfully!');
  }
}

// Data Access API
export async function getCourses(): Promise<Course[]> {
  const db = await getDB();
  return db.getAll('courses');
}

export async function saveCourse(course: Course): Promise<void> {
  const db = await getDB();
  await db.put('courses', course);
}

export async function getCheckpointsForCourse(courseId: string): Promise<Checkpoint[]> {
  const db = await getDB();
  return db.getAllFromIndex('checkpoints', 'by-course', courseId);
}

export async function saveCheckpoint(checkpoint: Checkpoint): Promise<void> {
  const db = await getDB();
  await db.put('checkpoints', checkpoint);
}

export async function deleteCheckpoint(checkpointId: string): Promise<void> {
  const db = await getDB();
  await db.delete('checkpoints', checkpointId);
}

export async function getCompetitions(): Promise<Competition[]> {
  const db = await getDB();
  return db.getAll('competitions');
}

export async function getActiveCompetition(): Promise<Competition | null> {
  const comps = await getCompetitions();
  return comps.find((c) => c.status === 'active') || comps[0] || null;
}

export async function saveCompetition(competition: Competition): Promise<void> {
  const db = await getDB();
  await db.put('competitions', competition);
}

export async function getTeamsForCompetition(competitionId: string): Promise<Team[]> {
  const db = await getDB();
  return db.getAllFromIndex('teams', 'by-competition', competitionId);
}

export async function getTeam(teamId: string): Promise<Team | undefined> {
  const db = await getDB();
  return db.get('teams', teamId);
}

export async function saveTeam(team: Team): Promise<void> {
  const db = await getDB();
  await db.put('teams', team);
}

export async function getSubmissionsForTeam(teamId: string): Promise<Submission[]> {
  const db = await getDB();
  return db.getAllFromIndex('submissions', 'by-team', teamId);
}

export async function getAllSubmissions(): Promise<Submission[]> {
  const db = await getDB();
  return db.getAll('submissions');
}

export async function saveSubmission(submission: Submission): Promise<void> {
  const db = await getDB();
  await db.put('submissions', submission);
}

export async function deleteSubmission(submissionId: string): Promise<void> {
  const db = await getDB();
  await db.delete('submissions', submissionId);
}
