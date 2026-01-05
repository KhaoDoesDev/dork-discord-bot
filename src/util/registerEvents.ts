import type { Client } from 'discord.js'; 

export function registerEvents(client: Client): void {
	for (const event of client.events) {
		console.log(`Registering event: ${event.name}`);
		client[event.once ? 'once' : 'on'](event.name, async (...args) => event.execute(...args));
	}
}
