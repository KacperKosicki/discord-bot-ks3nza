import { addXP } from './xpSystem.js';
import { applyLevelNick, extractLevelFromNick, buildSuggestedNick } from './nick.js';

const cooldown = new Set();

export async function handleMessageXP(message) {
  if (!message.inGuild() || message.author.bot) return;

  if (cooldown.has(message.author.id)) return;
  cooldown.add(message.author.id);
  setTimeout(() => cooldown.delete(message.author.id), 60 * 1000);

  const result = addXP(message.author.id, Math.floor(Math.random() * 6) + 5);

  const current = message.member.nickname || message.member.user.username;
  const levelInNick = extractLevelFromNick(current);

  if (levelInNick !== result.level) {
    const changed = await applyLevelNick(message.member, result.level);
    if (!changed && message.member.id === message.guild.ownerId) {
      const suggested = buildSuggestedNick(message.member, result.level);
      await message.author.send(
        `Hej! Na **${message.guild.name}** nie mogę zmienić Twojego nicku (jesteś właścicielem).\n` +
        `Ustaw ręcznie:\n\`\`\`\n${suggested}\n\`\`\``
      ).catch(() => {});
    }
  }

  if (result.leveledUp) {
    await message.channel.send(
      `🎉 ${message.author} awansował(a) na **poziom ${result.level}**!`
    ).catch(() => {});
  }
}
