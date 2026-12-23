/**
 * Shared constants used across the server.
 */

export const ROLES = [
  'guest',
  'member',
  'moderator',
  'wing_lead',
  'secretary',
  'president',
  'superadmin',
];

/**
 * Rank used to compare roles. A role with a higher rank includes all lower
 * privileges plus its own. `wing_lead` is a special case handled by
 * requireWingAccess (it is scoped to a specific wing).
 */
export const ROLE_RANK = {
  guest: 0,
  member: 1,
  moderator: 2,
  wing_lead: 3,
  secretary: 4,
  president: 5,
  superadmin: 6,
};

export const PENDING = 'pending';
export const APPROVED = 'approved';
export const REJECTED = 'rejected';

export const USER_STATUS = {
  PENDING_VERIFICATION: 'pending_verification',
  PENDING_APPROVAL: 'pending_approval',
  ACTIVE: 'active',
  SUSPENDED: 'suspended',
};

export const EVENT_TYPES = ['workshop', 'seminar', 'contest', 'hackathon', 'meetup'];

export const EVENT_STATUS = ['draft', 'published', 'ongoing', 'completed', 'cancelled'];

export const PROBLEM_DIFFICULTIES = ['easy', 'medium', 'hard'];

export const PROBLEM_PLATFORMS = ['Codeforces', 'LeetCode', 'AtCoder', 'CodeChef'];

export const DEFAULT_POINT_RULES = {
  solveEasy: 1,
  solveMedium: 3,
  solveHard: 5,
  dailyProblemBonus: 2,
  eventAttendance: 5,
  contestParticipation: 5,
  projectApprove: 10,
  blogApprove: 5,
};

export const CONTEST_RANK_POINTS = [
  { rank: 1, points: 20 },
  { rank: 2, points: 15 },
  { rank: 3, points: 10 },
  { participation: 5 },
];

export const MAX_LOGIN_ATTEMPTS = 5;
export const LOGIN_LOCK_MINUTES = 15;

export const COOKIE_REFRESH = 'cc_refresh';
