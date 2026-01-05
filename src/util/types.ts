import type { Guild, GuildMember, TextBasedChannel } from "discord.js";
import type { Command } from "../commands";
import type { Event } from "../events";

declare module 'discord.js' {
  export interface Client {
    commands: Map<string, Command>;
    events: Event[];
  }
}

export type Awaitable<T> = T | Promise<T>;

export type Context = {
  guild: Guild;
  member: GuildMember;
  channel: TextBasedChannel;
};