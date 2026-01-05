import { Client, GatewayIntentBits, Partials } from "discord.js";
import { loadCommands, loadEvents } from "./util/loaders.ts";
import { registerEvents } from "./util/registerEvents.ts";
import { env } from "bun";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [
    Partials.Channel,
    Partials.Message,
    Partials.User,
  ],
});

client.events = await loadEvents(new URL("events/", import.meta.url));
client.commands = await loadCommands(new URL("commands/", import.meta.url));

registerEvents(client);

void client.login(env.DISCORD_TOKEN);
