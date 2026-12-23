import { Setting } from '../models/Setting.js';

/**
 * Read the site settings (creates the default singleton if missing).
 * Point rules for scoring come from here so admins can tune them at runtime.
 */
export async function getSettings() {
  let settings = await Setting.findOne({ key: 'site' });
  if (!settings) {
    settings = await Setting.create({ key: 'site' });
  }
  return settings;
}

export async function updateSettings(patch) {
  const settings = await getSettings();
  for (const [section, value] of Object.entries(patch)) {
    if (section === 'club' || section === 'social') {
      settings[section] = { ...settings[section], ...value };
    } else if (section === 'points') {
      settings.points = { ...settings.points, ...value };
    }
  }
  await settings.save();
  return settings;
}

export async function getPointRules() {
  const settings = await getSettings();
  return settings.points;
}

export default { getSettings, updateSettings, getPointRules };
