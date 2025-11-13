import { SlashCommandBuilder } from 'discord.js';
import { setPreferredBase } from '../utils/nickPrefs.js';
import { getUserXP } from '../utils/xpSystem.js';
import { applyLevelNick, buildSuggestedNick } from '../utils/nick.js';

export const data = new SlashCommandBuilder()
  .setName('ustaw-nick')
  .setDescription('Ustaw swój bazowy pseudonim (bot dołoży tagi i [POZ. X])')
  .addStringOption(o =>
    o.setName('pseudonim')
     .setDescription('Twoja baza, np. KS3NZA')
     .setRequired(true)
     .setMaxLength(32)
  );

export async function execute(interaction) {
  const base = interaction.options.getString('pseudonim', true).trim();
  if (!base) return interaction.reply({ content: '❗ Pseudonim nie może być pusty.', ephemeral: true });

  setPreferredBase(interaction.user.id, base);

  const xp = getUserXP(interaction.user.id);
  const member = await interaction.guild.members.fetch(interaction.user.id).catch(() => null);

  if (!member) {
    return interaction.reply({ content: '❌ Nie znalazłem Twojego członkostwa na tym serwerze.', ephemeral: true });
  }

  const changed = await applyLevelNick(member, xp.level);

  if (changed) {
    return interaction.reply({ content: `✅ Ustawiono bazę na **${base}** i zaktualizowano Twój nick.`, ephemeral: true });
  } else {
    // owner / brak możliwości – podaj propozycję do ręcznego ustawienia
    const suggested = buildSuggestedNick(member, xp.level);
    return interaction.reply({
      content:
        `✅ Ustawiono bazę na **${base}**.\n` +
        `ℹ️ Nie mogłem zmienić nicku automatycznie. Ustaw ręcznie na:\n\`\`\`\n${suggested}\n\`\`\``,
      ephemeral: true
    });
  }
}
