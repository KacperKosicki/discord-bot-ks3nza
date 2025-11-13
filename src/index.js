import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { Client, Collection, GatewayIntentBits, Partials } from 'discord.js';
import { fileURLToPath } from 'url';

// ───────────────────────────────
//  ŚCIEŻKI PODSTAWOWE
// ───────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

// ───────────────────────────────
//  KONFIGURACJA KLIENTA
// ───────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates, // dla XP za głos, jeśli dodasz
  ],
  partials: [Partials.Channel, Partials.Message, Partials.User],
});

client.commands = new Collection();

// ───────────────────────────────
//  FUNKCJA REKUR. ŁADOWANIA
// ───────────────────────────────
function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.isFile() && p.endsWith('.js')) out.push(p);
  }
  return out;
}

// ───────────────────────────────
//  ŁADOWANIE KOMEND
// ───────────────────────────────
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = walk(commandsPath);

for (const filePath of commandFiles) {
  const rel = path.relative(__dirname, filePath).replace(/\\/g, '/');
  try {
    const mod = await import(`./${rel}`);
    if (mod?.data?.name && typeof mod.execute === 'function') {
      client.commands.set(mod.data.name, mod);
      console.log(`✅ Załadowano komendę: /${mod.data.name}`);
    } else {
      console.warn(`⚠️ Pominięto ${rel} — brak poprawnego eksportu data/execute`);
    }
  } catch (err) {
    console.error(`❌ Błąd ładowania komendy ${rel}:`, err);
  }
}

// ───────────────────────────────
//  ŁADOWANIE EVENTÓW
// ───────────────────────────────
const eventsPath = path.join(__dirname, 'events');
const eventFiles = fs.readdirSync(eventsPath).filter(f => f.endsWith('.js'));

for (const file of eventFiles) {
  try {
    const mod = await import(`./events/${file}`);
    const evt = mod?.default;

    if (!evt || !evt.name || typeof evt.execute !== 'function') {
      console.warn(`⚠️ Pominięto ${file} — brak poprawnego eksportu { name, execute }`);
      continue;
    }

    if (evt.once) {
      client.once(evt.name, (...args) => evt.execute(...args));
    } else {
      client.on(evt.name, (...args) => evt.execute(...args));
    }

    console.log(`✅ Załadowano event: ${evt.name}`);
  } catch (err) {
    console.error(`❌ Błąd ładowania eventu ${file}:`, err);
  }
}

client.login(process.env.DISCORD_TOKEN);
