import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('unban')
  .setDescription('Odbanuj użytkownika po ID lub nazwie')
  .addStringOption(o =>
    o.setName('id_lub_nazwa')
     .setDescription('ID użytkownika lub jego nazwa#tag')
     .setRequired(true)
  )
  .addStringOption(o =>
    o.setName('powód')
     .setDescription('Powód odbanowania')
     .setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction) {
  const input = interaction.options.getString('id_lub_nazwa', true);
  const reason = interaction.options.getString('powód') ?? 'Brak powodu';

  await interaction.deferReply({ ephemeral: true });

  try {
    const bans = await interaction.guild.bans.fetch();

    // 🔍 Szukamy użytkownika po ID lub nazwie#tag
    const match =
      bans.find(b => b.user.id === input) ||
      bans.find(b => `${b.user.username}#${b.user.discriminator}`.toLowerCase() === input.toLowerCase());

    if (!match) {
      return interaction.editReply('❌ Nie znaleziono zbanowanego użytkownika o takim ID lub nazwie.');
    }

    await interaction.guild.members.unban(match.user.id, reason);
    await interaction.editReply(`✅ Użytkownik **${match.user.tag}** został odbanowany. Powód: *${reason}*`);
  } catch (err) {
    console.error(err);
    await interaction.editReply('❌ Wystąpił błąd podczas odbanowywania użytkownika.');
  }
}
