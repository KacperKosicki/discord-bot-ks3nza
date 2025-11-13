import { Events } from 'discord.js';
import { handleMessageXP } from '../utils/messageXP.js';

export default {
  name: Events.MessageCreate,
  async execute(message) {
    try {
      await handleMessageXP(message);
    } catch (err) {
      console.error('❌ Błąd w naliczaniu XP:', err);
    }
  },
};
