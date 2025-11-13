import { SlashCommandBuilder } from 'discord.js';
import { getUserXP } from '../utils/xpSystem.js';
import { buildSuggestedNick } from '../utils/nick.js';

export const data = new SlashCommandBuilder()
  .setName('poziom-nick')
  .setDescription('Podaj mój sugerowany nick z aktualnym [POZ. X]');

export async function execute(interaction) {
  const xp = getUserXP(interaction.user.id);
  const member = await interaction.guild.members.fetch(interaction.user.id);
  const suggested = buildSuggestedNick(member, xp.level);

  await interaction.reply({
    content: `✍️ Skopiuj i wklej w **Edytuj profil serwera → Pseudonim**:\n\`\`\`\n${suggested}\n\`\`\``,
    ephemeral: true,
  });
}
