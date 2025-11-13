import { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('banlist')
  .setDescription('Wyświetl listę zbanowanych użytkowników (z paginacją)')
  .addIntegerOption(o =>
    o.setName('strona')
     .setDescription('Numer strony (domyślnie 1)')
     .setMinValue(1)
  )
  .addBooleanOption(o =>
    o.setName('pokaż_id')
     .setDescription('Czy pokazać również ID użytkowników? (domyślnie: nie)')
  )
  // aby użyć komendy trzeba mieć uprawnienie do banów
  .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers);

export async function execute(interaction) {
  const pageSize = 10;
  const page = interaction.options.getInteger('strona') ?? 1;
  const showIds = interaction.options.getBoolean('pokaż_id') ?? false;

  await interaction.deferReply({ ephemeral: true });

  try {
    const bans = await interaction.guild.bans.fetch();
    const total = bans.size;

    if (total === 0) {
      return interaction.editReply('✅ Obecnie nikt nie jest zbanowany.');
    }

    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);

    // posortuj alfabetycznie po nazwie
    const sorted = [...bans.values()].sort((a, b) =>
      a.user.username.localeCompare(b.user.username, 'pl', { sensitivity: 'base' })
    );

    const start = (safePage - 1) * pageSize;
    const slice = sorted.slice(start, start + pageSize);

    const lines = slice.map((ban, idx) => {
      const n = start + idx + 1;
      const tag = `${ban.user.tag}`;
      const id = showIds ? ` \`(${ban.user.id})\`` : '';
      const reason = ban.reason ? ` — *${ban.reason}*` : '';
      return `**${n}.** ${tag}${id}${reason}`;
    });

    const embed = new EmbedBuilder()
      .setTitle('🔨 Lista zbanowanych')
      .setDescription(lines.join('\n'))
      .setFooter({ text: `Strona ${safePage}/${totalPages} • Razem: ${total}` })
      .setTimestamp()
      .setColor(0xB22222);

    await interaction.editReply({ embeds: [embed] });
  } catch (err) {
    console.error(err);
    await interaction.editReply('❌ Nie udało się pobrać listy banów. Upewnij się, że bot ma uprawnienie **Ban Members**.');
  }
}
