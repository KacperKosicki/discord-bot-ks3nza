// src/events/guildMemberUpdate.js
import { Events } from 'discord.js';
import { getUserXP } from '../utils/xpSystem.js';
import { applyLevelNick } from '../utils/nick.js';

export default {
  name: Events.GuildMemberUpdate,
  async execute(oldMember, newMember) {
    // bierzemy aktualny level z bazy XP
    const { level } = getUserXP(newMember.user.id);

    // próbujemy ustawić nick z nowym prefiksem (na podstawie ról)
    await applyLevelNick(newMember, level);
  },
};
