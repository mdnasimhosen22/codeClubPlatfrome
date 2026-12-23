/** Client-side constants mirroring the server role/status model. */
export const ROLES = ['guest', 'member', 'moderator', 'wing_lead', 'secretary', 'president', 'superadmin'];

export const ROLE_RANK = {
  guest: 0,
  member: 1,
  moderator: 2,
  wing_lead: 3,
  secretary: 4,
  president: 5,
  superadmin: 6,
};

export const ROLE_LABELS = {
  guest: 'Guest',
  member: 'Member',
  moderator: 'Moderator',
  wing_lead: 'Wing Lead',
  secretary: 'Secretary',
  president: 'President',
  superadmin: 'Superadmin',
};

export const USER_STATUS_LABELS = {
  pending_verification: 'Pending Verification',
  pending_approval: 'Pending Approval',
  active: 'Active',
  suspended: 'Suspended',
};

/** Roles considered admin (can reach the admin area). */
export const ADMIN_ROLES = ['secretary', 'president', 'superadmin'];
