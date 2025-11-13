// src/utils/xpSystem.js
import fs from 'fs';
import path from 'path';

const xpPath = path.resolve('src/data/xpData.json');
const BASE = 100; // próg: (L+1)^2 * BASE

export function loadXP() {
  if (!fs.existsSync(xpPath)) return {};
  return JSON.parse(fs.readFileSync(xpPath, 'utf8'));
}

export function saveXP(data) {
  fs.writeFileSync(xpPath, JSON.stringify(data, null, 2));
}

export function requiredXPFor(levelPlusOne) {
  return Math.pow(levelPlusOne, 2) * BASE;
}

export function addXP(userId, amount) {
  const data = loadXP();
  if (!data[userId]) data[userId] = { xp: 0, level: 1 };

  data[userId].xp += amount;

  // policz, czy faktycznie nastąpił awans
  let leveledUp = false;
  while (data[userId].xp >= requiredXPFor(data[userId].level + 1)) {
    data[userId].level++;
    leveledUp = true;
  }

  saveXP(data);
  return { ...data[userId], leveledUp };
}

export function getUserXP(userId) {
  const data = loadXP();
  return data[userId] || { xp: 0, level: 1 };
}

export function setUserXP(userId, xp) {
  const data = loadXP();
  if (!data[userId]) data[userId] = { xp: 0, level: 1 };

  data[userId].xp = Math.max(0, xp);

  // PRZELICZ level w górę i w dół wg XP
  let lvl = 1;
  while (data[userId].xp >= requiredXPFor(lvl + 1)) {
    lvl++;
  }
  data[userId].level = lvl;

  saveXP(data);
  return data[userId];
}

export function setUserLevel(userId, level) {
  const data = loadXP();
  if (!data[userId]) data[userId] = { xp: 0, level: 1 };

  data[userId].level = Math.max(1, level);

  // ustaw minimalny XP dla tego poziomu (dolny próg)
  const minXpForLevel = requiredXPFor(data[userId].level);
  if (data[userId].xp < minXpForLevel) data[userId].xp = minXpForLevel;

  saveXP(data);
  return data[userId];
}

// ⬇⬇⬇ brakujący eksport do /xp-top
export function topUsers(limit = 10) {
  const data = loadXP();
  const arr = Object.entries(data).map(([id, v]) => ({ id, ...v }));
  arr.sort((a, b) => (b.level - a.level) || (b.xp - a.xp));
  return arr.slice(0, limit);
}
