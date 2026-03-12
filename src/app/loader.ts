import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

import type { ClientEvents } from "discord.js";

import type { ArchteturisClient } from "../types/client.js";
import type { CommandDefinition } from "../types/command.js";
import type { EventDefinition } from "../types/event.js";

const SUPPORTED_EXTENSIONS = new Set([".js", ".mjs", ".cjs", ".ts", ".mts", ".cts"]);

const isLoadableFile = (fileName: string): boolean => {
  if (fileName.endsWith(".d.ts")) {
    return false;
  }

  return [...SUPPORTED_EXTENSIONS].some((extension) => fileName.endsWith(extension));
};

const collectFiles = async (directoryPath: string): Promise<string[]> => {
  const entries = await readdir(directoryPath, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = join(directoryPath, entry.name);

      if (entry.isDirectory()) {
        return collectFiles(fullPath);
      }

      return isLoadableFile(entry.name) ? [fullPath] : [];
    })
  );

  return files.flat();
};

const loadModuleDefault = async <T>(filePath: string): Promise<T> => {
  const moduleUrl = pathToFileURL(filePath).href;
  const imported = (await import(moduleUrl)) as { default?: T };

  if (!imported.default) {
    throw new Error(`Expected a default export in "${filePath}".`);
  }

  return imported.default;
};

export const loadCommands = async (
  client: ArchteturisClient,
  commandsPath: string
): Promise<CommandDefinition[]> => {
  const files = await collectFiles(commandsPath);
  const commands = await Promise.all(
    files.map((filePath) => loadModuleDefault<CommandDefinition>(filePath))
  );

  client.archteturis.commands.clear();

  for (const command of commands) {
    client.archteturis.commands.set(command.name, command);
  }

  client.archteturis.logger.info(`Loaded ${commands.length} command(s).`);

  return commands;
};

export const loadEvents = async (
  client: ArchteturisClient,
  eventsPath: string
): Promise<void> => {
  const files = await collectFiles(eventsPath);
  const events = await Promise.all(
    files.map((filePath) => loadModuleDefault<EventDefinition>(filePath))
  );

  for (const event of events) {
    const handler = (...args: ClientEvents[typeof event.name]) => {
      void event.run(client, ...args);
    };

    if (event.once) {
      client.once(event.name, handler);
    } else {
      client.on(event.name, handler);
    }
  }

  client.archteturis.logger.info(`Loaded ${events.length} event(s).`);
};