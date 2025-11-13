import { SlashCommandBuilder } from 'discord.js';
import { clearPreferredBase } from '../utils/nickPrefs.js';
import { getUserXP } from '../utils/xpSystem.js';
import { applyLevelNick, buildSuggestedNick } from '../utils/nick.js';

export const data = new SlashCommandBuilder()
  .setName('reset-nick')
  .setDescription('Usuń mój bazowy pseudonim – wróć do domyślnego (nazwa/aktualny nick bez preferencji)');

export async function execute(interaction) {
  clearPreferredBase(interaction.user.id);

  const xp = getUserXP(interaction.user.id);
  const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);

  if (!member) {
    return interaction.reply({ content: '✅ Preferencja usunięta.', ephemeral: true });
  }

  const changed = await applyLevelNick(member, xp.level);

  if (changed) {
    return interaction.reply({ content: '✅ Preferencja usunięta. Zaktualizowałem Twój nick.', ephemeral: true });
  } else {
    const suggested = buildSuggestedNick(member, xp.level);
    return interaction.reply({
      content:
        '✅ Preferencja usunięta.\n' +
        'ℹ️ Nie mogłem zmienić nicku automatycznie. Jeśli chcesz, ustaw ręcznie:\n' +
        `\`\`\`\n${suggested}\n\`\`\``,
      ephemeral: true
    });
  }
}
