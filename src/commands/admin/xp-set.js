import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { setUserXP, setUserLevel, requiredXPFor } from '../../utils/xpSystem.js';
import { applyLevelNick, buildSuggestedNick } from '../../utils/nick.js';

export const data = new SlashCommandBuilder()
  .setName('xp-set')
  .setDescription('Ustaw XP lub poziom użytkownika (testy)')
  .addUserOption(o => o.setName('użytkownik').setDescription('Kto').setRequired(true))
  .addIntegerOption(o => o.setName('xp').setDescription('Na ile XP ustawić').setMinValue(0))
  .addIntegerOption(o => o.setName('poziom').setDescription('Na jaki poziom ustawić').setMinValue(1))
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  const user = interaction.options.getUser('użytkownik', true);
  const xp = interaction.options.getInteger('xp');
  const lvl = interaction.options.getInteger('poziom');

  if (xp == null && lvl == null) {
    return interaction.reply({ content: '❗ Podaj `xp` lub `poziom`.', ephemeral: true });
  }

  let res;
  if (xp != null) res = setUserXP(user.id, xp);
  if (lvl != null) res = setUserLevel(user.id, lvl);

  // dopasuj nick do nowego poziomu
  const member = await interaction.guild.members.fetch(user.id).catch(() => null);
  if (member) {
    const changed = await applyLevelNick(member, res.level);
    if (!changed && member.id === interaction.guild.ownerId) {
      const suggested = buildSuggestedNick(member, res.level);
      await member.send(
        `Po **/xp-set** na **${interaction.guild.name}** ustaw ręcznie nick na:\n` +
        `\`\`\`\n${suggested}\n\`\`\``
      ).catch(() => {});
    }
  }

  const next = requiredXPFor(res.level + 1);
  await interaction.reply(`🛠️ Ustawiono **${user.tag}** → poziom **${res.level}**, XP: **${res.xp}/${next}**.`);
}
