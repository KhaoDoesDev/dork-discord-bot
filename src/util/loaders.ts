import type { PathLike } from 'node:fs';
import { readdir, stat } from 'node:fs/promises';
import type { Command } from '../commands/index.ts';
import type { Event } from '../events/index.ts';

export async function loadStructures<T>(
	dir: PathLike,
): Promise<T[]> {
	const result: T[] = [];
	const statDir = await stat(dir);
	if (!statDir.isDirectory()) {
		throw new Error(`The directory '${dir}' is not a directory.`);
	}

	const files = await readdir(dir);
	for (const file of files) {
		if (file === 'index.ts' || !file.endsWith('.ts')) continue;
		const structure = (await import(`${dir}/${file}`)).default;
		result.push(structure);
	}

	return result;
}

export async function loadCommands(dir: PathLike, recursive = true): Promise<Map<string, Command>> {
	return (await loadStructures<Command>(dir)).reduce(
		(acc, cur) => acc.set(cur.data.name, cur),
		new Map<string, Command>(),
	);
}

export async function loadEvents(dir: PathLike, recursive = true): Promise<Event[]> {
	return loadStructures<Event>(dir);
}
