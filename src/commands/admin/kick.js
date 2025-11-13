import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('kick')
  .setDescription('Wyrzuć użytkownika')
  .addUserOption(o =>
    o.setName('użytkownik').setDescription('Kogo wyrzucić').setRequired(true)
  )
  .addStringOption(o =>
    o.setName('powód').setDescription('Powód wyrzucenia')
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers);

export async function execute(interaction) {
  const user = interaction.options.getUser('użytkownik', true);
  const reason = interaction.options.getString('powód') ?? 'Brak powodu';
  const member = await interaction.guild.members.fetch(user.id).catch(() => null);

  if (!member) return interaction.reply({ content: '❌ Nie znaleziono członka.', ephemeral: true });
  if (!member.kickable) return interaction.reply({ content: '❌ Nie mogę wyrzucić tej osoby (hierarchia ról).', ephemeral: true });

  await member.kick(reason);
  await interaction.reply(`👢 Wyrzucono **${user.tag}**. Powód: *${reason}*`);
}
