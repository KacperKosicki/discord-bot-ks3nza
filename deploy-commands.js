import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { REST, Routes } from 'discord.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else if (entry.isFile() && p.endsWith('.js')) out.push(p);
  }
  return out;
}

const commands = [];
const files = walk(path.join(__dirname, 'src', 'commands'));
for (const file of files) {
  const rel = path.relative(__dirname, file).replace(/\\/g, '/');
  const m = await import(`./${rel}`);
  if (m?.data) commands.push(m.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

console.log('🔁 Rejestrowanie komend…');
await rest.put(
  Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
  { body: commands }
);
console.log(`✅ Zarejestrowano ${commands.length} komend.`);
