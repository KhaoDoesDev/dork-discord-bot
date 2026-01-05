import type { ClientEvents } from 'discord.js';
import type { Awaitable } from '../util/types';

export type Event<T extends keyof ClientEvents = keyof ClientEvents> = {
	name: T;
	once?: boolean;
	execute(...parameters: ClientEvents[T]): Awaitable<void>;
};