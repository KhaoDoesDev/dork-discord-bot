import { URL } from "node:url";
import { API } from "@discordjs/core/http-only";
import { REST } from "discord.js";
import { loadCommands } from "./loaders.ts";
import { env } from "bun";

const commands = await loadCommands(new URL("../commands/", import.meta.url));

const rest = new REST({ version: "10" }).setToken(env.DISCORD_TOKEN!);
const api = new API(rest);

const result = await api.applicationCommands.bulkOverwriteGlobalCommands(
  env.APPLICATION_ID!,
  [...commands.values()].map((command) => command.data.toJSON())
);

console.log(`Successfully registered ${result.length} commands.`);
