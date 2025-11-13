import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { topUsers, requiredXPFor } from '../utils/xpSystem.js';

export const data = new SlashCommandBuilder()
  .setName('xp-top')
  .setDescription('Top graczy XP')
  .addIntegerOption(o => o.setName('limit').setDescription('Ile wyświetlić (1–25)').setMinValue(1).setMaxValue(25));

export async function execute(interaction) {
  const limit = interaction.options.getInteger('limit') ?? 10;
  const top = topUsers(limit);

  if (top.length === 0) return interaction.reply('🚫 Brak danych XP.');

  const lines = await Promise.all(top.map(async (u, i) => {
    const member = await interaction.guild.members.fetch(u.id).catch(() => null);
    const name = member?.user?.tag ?? `ID:${u.id}`;
    const next = requiredXPFor(u.level + 1);
    return `**${i + 1}.** ${name} — poziom **${u.level}** (${u.xp}/${next})`;
  }));

  const embed = new EmbedBuilder()
    .setTitle('🏆 TOP XP')
    .setDescription(lines.join('\n'))
    .setColor(0xf1c40f);

  await interaction.reply({ embeds: [embed] });
}
