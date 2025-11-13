import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('ping')
  .setDescription('Test: czy bot działa?');

export async function execute(interaction) {
  // prosty test opóźnienia
  const sent = await interaction.reply({ content: '⏳ Liczę ping…', fetchReply: true });
  const diff = sent.createdTimestamp - interaction.createdTimestamp;
  await interaction.editReply(`🏓 Pong! Latencja interakcji: **${diff}ms**`);
}
