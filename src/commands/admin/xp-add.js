import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';
import { addXP, requiredXPFor } from '../../utils/xpSystem.js';
import { applyLevelNick } from '../../utils/nick.js';

export const data = new SlashCommandBuilder()
  .setName('xp-add')
  .setDescription('Dodaj XP użytkownikowi (testy)')
  .addUserOption(o => o.setName('użytkownik').setDescription('Komu dodać').setRequired(true))
  .addIntegerOption(o => o.setName('ilość').setDescription('Ile XP dodać').setRequired(true).setMinValue(1))
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

export async function execute(interaction) {
  const user = interaction.options.getUser('użytkownik', true);
  const amount = interaction.options.getInteger('ilość', true);
  const after = addXP(user.id, amount);

  const member = await interaction.guild.members.fetch(user.id).catch(() => null);
  if (member) await applyLevelNick(member, after.level);

  const next = requiredXPFor(after.level + 1);
  await interaction.reply(`✅ Dodano **${amount} XP** dla **${user.tag}** → poziom **${after.level}** (${after.xp}/${next}).`);
}
