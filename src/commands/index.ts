import type { CacheType, Interaction, SlashCommandBuilder } from 'discord.js';
import type { Awaitable } from '../util/types';

export type Command = {
	data: SlashCommandBuilder;
	execute(interaction: Interaction<CacheType>): Awaitable<void>;
};