import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('ban')
  .setDescription('Zbanuj użytkownika')
  .addUserOption(o =>
    o.setName('użytkownik').setDescription('Kogo zbanować').setRequired(true)
  )
  .addStringOption(o =>
    o.setName('powód').setDescription('Powód bana')
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction) {
  const user = interaction.options.getUser('użytkownik', true);
  const reason = interaction.options.getString('powód') ?? 'Brak powodu';

  const member = await interaction.guild.members.fetch(user.id).catch(() => null);
  if (member && !member.bannable) {
    return interaction.reply({ content: '❌ Nie mogę zbanować tej osoby (hierarchia ról).', ephemeral: true });
  }

  await interaction.guild.bans.create(user.id, { reason }).catch(async () => {
    await interaction.reply({ content: '❌ Nie udało się zbanować użytkownika.', ephemeral: true });
  });

  if (!interaction.replied) {
    await interaction.reply(`🔨 Zbanowano **${user.tag}**. Powód: *${reason}*`);
  }
}
