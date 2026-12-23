import { User } from '../models/User.js';
import { Event } from '../models/Event.js';
import { Problem } from '../models/Problem.js';
import { Resource } from '../models/Resource.js';

/**
 * Global search across members, events, problems and resources.
 */
export async function globalSearch(q, { limit = 20 } = {}) {
  if (!q) return { members: [], events: [], problems: [], resources: [] };
  const regex = { $regex: q, $options: 'i' };

  const [members, events, problems, resources] = await Promise.all([
    User.find({ deletedAt: null, name: regex }).select('name avatar role batch').limit(limit),
    Event.find({ deletedAt: null, title: regex }).select('title slug start').limit(limit),
    Problem.find({ deletedAt: null, title: regex }).select('title platform difficulty').limit(limit),
    Resource.find({ deletedAt: null, title: regex }).select('title type').limit(limit),
  ]);

  return { members, events, problems, resources };
}

export default { globalSearch };
