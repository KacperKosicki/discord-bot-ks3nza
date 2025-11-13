import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('clear')
  .setDescription('Usuń ostatnie wiadomości z kanału')
  .addIntegerOption(o =>
    o.setName('ile')
     .setDescription('Liczba wiadomości do usunięcia (1–100)')
     .setMinValue(1)
     .setMaxValue(100)
     .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  const amount = interaction.options.getInteger('ile');
  if (!interaction.channel?.bulkDelete) {
    return interaction.reply({ content: '❌ Tego typu kanał nie wspiera czyszczenia.', ephemeral: true });
  }
  await interaction.deferReply({ ephemeral: true });
  try {
    const deleted = await interaction.channel.bulkDelete(amount, true);
    await interaction.editReply(`🧹 Usunięto **${deleted.size}** wiadomości.`);
  } catch (err) {
    console.error(err);
    await interaction.editReply('❌ Nie udało się usunąć wiadomości (być może są starsze niż 14 dni).');
  }
}
