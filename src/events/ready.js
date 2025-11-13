// src/events/ready.js
import { Events, ActivityType } from 'discord.js';
import { startVoiceXpScheduler } from '../utils/voiceXP.js';

export default {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`✅ Zalogowano jako ${client.user.tag}`);

    // ładny status po starcie
    client.user.setPresence({
      activities: [{ name: '/ping — BOT KS3NZA', type: ActivityType.Playing }],
      status: 'online',
    });

    // start liczenia XP za kanały głosowe
    startVoiceXpScheduler(client);
  },
};
