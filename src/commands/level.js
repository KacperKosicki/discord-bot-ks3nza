import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getUserXP, requiredXPFor } from '../utils/xpSystem.js';

export const data = new SlashCommandBuilder()
  .setName('poziom')
  .setDescription('Sprawdź swój lub cudzy poziom')
  .addUserOption(opt =>
    opt.setName('użytkownik').setDescription('Kogo sprawdzić?')
  );

function bar(percent) {
  const blocks = 20;
  const filled = Math.round((percent / 100) * blocks);
  return '▰'.repeat(filled) + '▱'.repeat(blocks - filled);
}

export async function execute(interaction) {
  const user = interaction.options.getUser('użytkownik') || interaction.user;
  const xp = getUserXP(user.id);

  const next = requiredXPFor(xp.level + 1);
  const percent = Math.min(100, ((xp.xp / next) * 100));
  const embed = new EmbedBuilder()
    .setTitle(`📊 Poziom — ${user.username}`)
    .setDescription([
      `**Poziom:** ${xp.level}`,
      `**XP:** ${xp.xp} / ${next}`,
      '',
      `${bar(percent)}  ${percent.toFixed(1)}%`
    ].join('\n'))
    .setColor(0x00a8ff);

  await interaction.reply({ embeds: [embed] });
}
