// src/utils/nick.js
import { PermissionFlagsBits } from 'discord.js';
import { getPreferredBase } from './nickPrefs.js';

// regex na [POZ. X]
const LEVEL_TAG_RE = /\[POZ\. *\d+]/i;

// regex na admin-tag TYLKO na początku nicku, np. [SZEF], [HEAD], ...
const ADMIN_TAG_RE = /^\[(SZEF|HEAD|ADMIN|QUEEN|TECH|MOD|POM|TEST|ZIOM)]/i;

// 🔝 PRIORYTET RÓL → PREFIKS
// Kolejność = hierarchia: pierwsza pasująca rola wygrywa
const ROLE_PRIORITY = [
  { id: '980004482580639754', tag: '[SZEF]' },   // 👑 • Szef
  { id: '1189688014293712956', tag: '[HEAD]' },  // 🛑 • Head Admin
  { id: '980004064530137098', tag: '[ADMIN]' },  // 🅰️ • Admin
  { id: '1438475524685959229', tag: '[QUEEN]' },   // 👑 • Królowa
  { id: '981816339998068766', tag: '[TECH]' },   // 🔧 • Technik
  { id: '980003454669955095', tag: '[MOD]' },    // ✅ • Moderator
  { id: '1029498259611324488', tag: '[POM]' },   // 🔰 • Pomocnik
  { id: '1029500001673564211', tag: '[TEST]' },  // 🛡️ • Tester
  { id: '1013506343577063474', tag: '[ZIOM]' },  // 💎 • Ziomuś
];

export function extractLevelFromNick(nickOrName) {
  const m = nickOrName?.match(/\[POZ\. *(\d+)]/i);
  return m ? parseInt(m[1], 10) : null;
}

// szukanie tagu admina TYLKO z ról
function findAdminTagFromRoles(member) {
  // 1) po ID (pewne mapowanie)
  for (const roleDef of ROLE_PRIORITY) {
    if (member.roles.cache.has(roleDef.id)) {
      return roleDef.tag;
    }
  }
  return null;
}

// wybór finalnego prefiksu admina – WYŁĄCZNIE z ról
function pickAdminTag(member) {
  return findAdminTagFromRoles(member); // brak roli → brak taga
}

function canChangeNick(member) {
  const me = member.guild.members.me;
  if (!me) return false;
  if (member.id === member.guild.ownerId) return false; // ownera nie zmienimy
  if (!me.permissions.has(PermissionFlagsBits.ManageNicknames)) return false;
  if (!member.manageable) return false; // hierarchia ról
  return true;
}

// czyścimy nick z [POZ. X] i [SZEF]/[HEAD]/... żeby dostać samą bazę
function extractBaseFromCurrent(member) {
  let base = member.nickname || member.user.username;
  base = base.replace(LEVEL_TAG_RE, '');
  base = base.replace(ADMIN_TAG_RE, '');
  base = base.trim().replace(/\s+/g, ' ');
  return base;
}

// 🔁 NOWA KOLEJNOŚĆ: [TAG] NAZWA [POZ. X]
function buildNickFromParts({ adminTag, level, base }) {
  const levelTag = `[POZ. ${level}]`;
  let nick;

  if (adminTag) {
    // [SZEF] Kacper [POZ. 6]
    nick = `${adminTag} ${base} ${levelTag}`;
  } else {
    // Kacper [POZ. 6]
    nick = `${base} ${levelTag}`;
  }

  // normalizacja spacji
  nick = nick.trim().replace(/\s+/g, ' ');

  // limit 32 znaków Discorda
  if (nick.length > 32) nick = nick.slice(0, 32);

  return nick;
}

/** Zwraca nick, który należy ustawić (bierze pod uwagę preferencję usera) */
export function buildSuggestedNick(member, level) {
  const preferred = getPreferredBase(member.user.id);
  const base = preferred || extractBaseFromCurrent(member);
  const adminTag = pickAdminTag(member); // tylko z ról
  return buildNickFromParts({ adminTag, level, base });
}

/** Ustaw nick zgodny z poziomem i preferencją usera. Zwraca true, jeśli zmieniono. */
export async function applyLevelNick(member, level) {
  if (!canChangeNick(member)) return false;

  const preferred = getPreferredBase(member.user.id);
  const base = preferred || extractBaseFromCurrent(member);
  const adminTag = pickAdminTag(member); // tylko z ról
  const desired = buildNickFromParts({ adminTag, level, base });

  const current = member.nickname || member.user.username;
  if (current === desired) return false;

  try {
    await member.setNickname(desired);
    return true;
  } catch {
    return false;
  }
}
