import { SlashCommandBuilder, PermissionFlagsBits } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('zaganiaj')
  .setDescription('Pinguj wskazaną rolę z wiadomością')
  .addRoleOption(o =>
    o.setName('rola').setDescription('Którą rolę zawołać?').setRequired(true)
  )
  .addStringOption(o =>
    o.setName('wiadomość').setDescription('Dodatkowa treść').setRequired(false)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  const role = interaction.options.getRole('rola', true);
  const msg  = interaction.options.getString('wiadomość') ?? '';

  // aby bot mógł zawołać rolę, rola musi pozwalać na "Allow anyone to @mention this role"
  // lub wysyłamy z allowedMentions: { roles: [role.id] }
  await interaction.channel.send({
    content: `${role} ${msg}`.trim(),
    allowedMentions: { roles: [role.id] }
  });

  await interaction.reply({ content: `📢 Zawołano rolę **${role.name}**.`, ephemeral: true });
}
