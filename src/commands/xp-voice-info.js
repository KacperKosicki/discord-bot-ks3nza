import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import { getVoiceXpInfo, VOICE_TICK_MINUTES, VOICE_BASE_XP } from '../utils/voiceXP.js';

export const data = new SlashCommandBuilder()
  .setName('xp-voice-info')
  .setDescription('Sprawdź ile XP dostajesz za bycie na kanale głosowym');

export async function execute(interaction) {
  const member = interaction.member; // autor komendy na serwerze
  const info = getVoiceXpInfo(member);

  const lines = [];

  if (!info.inVoice) {
    lines.push('🔇 **Nie jesteś na żadnym kanale głosowym.**');
  } else {
    lines.push(`🎧 Kanał: **${info.channelName}**`);
    lines.push(`👥 Ludzie (bez botów): **${info.humansInChannel}**`);
    lines.push(`🛌 AFK channel: **${info.isAfk ? 'tak' : 'nie'}**`);
    lines.push('');
    lines.push(`🎙️ Wyciszony (self-mute): **${info.selfMute ? 'tak' : 'nie'}**`);
    lines.push(`🔕 Ogłuszony (self-deaf): **${info.selfDeaf ? 'tak' : 'nie'}**`);
    lines.push(`📹 Kamera: **${info.selfVideo ? 'tak' : 'nie'}**`);
    lines.push(`📺 Stream: **${info.streaming ? 'tak' : 'nie'}**`);
  }

  lines.push('');
  lines.push(`📦 Bazowe XP: **${VOICE_BASE_XP}** co **${VOICE_TICK_MINUTES} min**`);
  lines.push(`🔢 Mnożnik: **${info.multiplier.toFixed(2)}x**`);
  lines.push(`⭐ XP za 1 tick: **${info.xpPerTick}**`);

  const embed = new EmbedBuilder()
    .setTitle('🎧 Voice XP — podgląd')
    .setDescription(lines.join('\n'))
    .setColor(0x3498db);

  await interaction.reply({ embeds: [embed], ephemeral: true });
}
