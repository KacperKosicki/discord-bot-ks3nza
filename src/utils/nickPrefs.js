import fs from 'fs';
import path from 'path';

const prefsPath = path.resolve('src/data/nickPrefs.json');

function load() {
  if (!fs.existsSync(prefsPath)) return {};
  return JSON.parse(fs.readFileSync(prefsPath, 'utf8'));
}

function save(data) {
  fs.writeFileSync(prefsPath, JSON.stringify(data, null, 2));
}

export function getPreferredBase(userId) {
  const db = load();
  return db[userId] || null;
}

export function setPreferredBase(userId, base) {
  const db = load();
  if (base && base.trim()) db[userId] = base.trim();
  else delete db[userId];
  save(db);
}

export function clearPreferredBase(userId) {
  const db = load();
  delete db[userId];
  save(db);
}
