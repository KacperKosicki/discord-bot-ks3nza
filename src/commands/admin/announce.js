import { SlashCommandBuilder, ChannelType, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('announce')
  .setDescription('Wyślij ogłoszenie na wskazany kanał')
  .addChannelOption(o =>
    o.setName('kanał')
     .setDescription('Kanał docelowy')
     .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
     .setRequired(true)
  )
  .addStringOption(o =>
    o.setName('tytuł').setDescription('Tytuł ogłoszenia').setRequired(true)
  )
  .addStringOption(o =>
    o.setName('treść').setDescription('Treść ogłoszenia').setRequired(true)
  )
  .addBooleanOption(o =>
    o.setName('pinguj_everyone').setDescription('Czy zawołać @everyone?')
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages);

export async function execute(interaction) {
  const channel = interaction.options.getChannel('kanał', true);
  const title = interaction.options.getString('tytuł', true);
  const body = interaction.options.getString('treść', true);
  const pingEveryone = interaction.options.getBoolean('pinguj_everyone') ?? false;

  const embed = new EmbedBuilder()
    .setTitle(title)
    .setDescription(body)
    .setColor(0x00AE86)
    .setFooter({ text: `Ogłoszenie • ${interaction.user.tag}` })
    .setTimestamp();

  await channel.send({
    content: pingEveryone ? '@everyone' : undefined,
    embeds: [embed],
    allowedMentions: { parse: pingEveryone ? ['everyone'] : [] }
  });

  await interaction.reply({ content: `📣 Wysłano ogłoszenie na ${channel}.`, ephemeral: true });
}
