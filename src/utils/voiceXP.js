// src/utils/voiceXP.js
import { ChannelType } from 'discord.js';
import { addXP } from './xpSystem.js';
import { applyLevelNick, extractLevelFromNick, buildSuggestedNick } from './nick.js';

// CO ILE MINUT NALICZAĆ XP
const TICK_MS = 60 * 1000; // 1 minuta (testowo)
const BASE_XP = 10;        // bazowe XP za tick

// 🔢 KONFIGURACJA MNOŻNIKÓW (łatwa do zmiany)
const SOLO_BONUS   = 0.2; // sam na kanale:   +20%  -> 12 XP
const GROUP_BONUS  = 0.6; // 2+ osób:        +60%  -> 16 XP
const ACTIVE_BONUS = 0.2; // nie zmutowany:  +20%
const VIDEO_BONUS  = 0.4; // kamera/stream:  +40%

// 📢 KANAŁ DO OGŁASZANIA AWANSÓW
const LEVEL_UP_CHANNEL_ID = '980425865164902410';

// eksport do komendy /xp-voice-info
export const VOICE_TICK_MINUTES = TICK_MS / 60000;
export const VOICE_BASE_XP = BASE_XP;

// ───────────────────────────────
//  MNOŻNIKI VOICE – TYLKO BONUSY
// ───────────────────────────────
function calcMultiplier(member) {
  const vs = member.voice;
  const ch = vs?.channel;
  if (!ch) return 0;

  // AFK channel → 0 XP (zero, żeby nie farmić afk)
  if (member.guild.afkChannelId && ch.id === member.guild.afkChannelId) return 0;

  let mult = 1.0; // baza = 1.0 → zawsze min. 10 XP

  const humansInChannel = ch.members.filter(m => !m.user.bot).size;

  // 🔹 sam vs 2+ osób (bez kombinowania na 3/4/5…)
  if (humansInChannel <= 1) {
    mult += SOLO_BONUS;
  } else {
    mult += GROUP_BONUS;
  }

  // 🔹 bonus za pełny udział (nie zmutowany i nie ogłuszony)
  if (!vs.selfMute && !vs.selfDeaf) {
    mult += ACTIVE_BONUS;
  }

  // 🔹 bonus za kamerę lub stream
  if (vs.selfVideo || vs.streaming) {
    mult += VIDEO_BONUS;
  }

  // zaokrąglenie do 2 miejsc
  mult = Math.round(mult * 100) / 100;

  return mult; // nigdy < 1.0, bo nie ma kar
}

// ───────────────────────────────
//  TYLKO PODGLĄD – /xp-voice-info
// ───────────────────────────────
export function getVoiceXpInfo(member) {
  const vs = member.voice;
  const ch = vs?.channel || null;
  const inVoice = !!ch;

  const isAfk =
    inVoice && member.guild.afkChannelId && ch.id === member.guild.afkChannelId;
  const humansInChannel = inVoice
    ? ch.members.filter(m => !m.user.bot).size
    : 0;

  const mult = inVoice && !isAfk ? calcMultiplier(member) : 0;
  const xpPerTick = Math.round(BASE_XP * mult);

  return {
    inVoice,
    isAfk,
    channelName: ch?.name ?? null,
    humansInChannel,
    selfMute: !!vs?.selfMute,
    selfDeaf: !!vs?.selfDeaf,
    selfVideo: !!vs?.selfVideo,
    streaming: !!vs?.streaming,
    multiplier: mult,
    xpPerTick,
  };
}

// ───────────────────────────────
//  TICK XP – CICHY, ALE Z LEVEL-UP
// ───────────────────────────────
async function tickGuild(guild) {
  for (const ch of guild.channels.cache.values()) {
    if (ch.type !== ChannelType.GuildVoice) continue;

    for (const member of ch.members.values()) {
      if (!member || member.user.bot) continue;

      const mult = calcMultiplier(member);
      if (mult <= 0) continue; // np. AFK

      const add = Math.round(BASE_XP * mult);

      // ⬇ NALICZAMY XP I SPRAWDZAMY LEVEL, TAK JAK W handleMessageXP
      const result = addXP(member.user.id, add);

      // aktualizacja nicku
      try {
        const current = member.nickname || member.user.username;
        const levelInNick = extractLevelFromNick(current);

        if (levelInNick !== result.level) {
          const changed = await applyLevelNick(member, result.level);

          // jeśli to owner i nie możemy zmienić nicku → DM z propozycją
          if (!changed && member.id === guild.ownerId) {
            const suggested = buildSuggestedNick(member, result.level);
            await member.user.send(
              `Hej! Na **${guild.name}** nie mogę zmienić Twojego nicku (jesteś właścicielem).\n` +
              `Ustaw ręcznie:\n\`\`\`\n${suggested}\n\`\`\``
            ).catch(() => {});
          }
        }
      } catch (e) {
        console.error('[VoiceXP] Błąd przy aktualizacji nicku:', e);
      }

      // komunikat o awansie – IDENTYCZNY jak przy messageXP
      try {
        if (result.leveledUp) {
          const levelChannel = guild.channels.cache.get(LEVEL_UP_CHANNEL_ID);
          if (levelChannel && levelChannel.isTextBased()) {
            await levelChannel.send(
              `🎉 ${member} awansował(a) na **poziom ${result.level}**!`
            );
          }
        }
      } catch (e) {
        console.error('[VoiceXP] Błąd przy wysyłaniu komunikatu o awansie:', e);
      }
    }
  }
}

export function startVoiceXpScheduler(client) {
  if (client.voiceXpInterval) return;

  client.voiceXpInterval = setInterval(async () => {
    for (const guild of client.guilds.cache.values()) {
      try {
        await tickGuild(guild);
      } catch (e) {
        console.error(`[VoiceXP] Błąd tickGuild w ${guild.name}:`, e);
      }
    }
  }, TICK_MS);

  console.log(
    `🎧 Voice XP scheduler (silent) wystartował: co ${TICK_MS / 60000} min, bazowo ${BASE_XP} XP`
  );
}

export function stopVoiceXpScheduler(client) {
  if (client.voiceXpInterval) {
    clearInterval(client.voiceXpInterval);
    client.voiceXpInterval = null;
    console.log('🛑 Voice XP scheduler zatrzymany');
  }
}
