import { Client, Collection, GatewayIntentBits } from "discord.js";

import type {
  ArchteturisClient,
  CreateBotOptions,
  ErrorMiddleware
} from "../types/client.js";
import { createLogger } from "../utils/logger.js";

const normalizeErrorHandlers = (
  onError: CreateBotOptions["onError"]
): ErrorMiddleware[] => {
  if (!onError) {
    return [];
  }

  return Array.isArray(onError) ? onError : [onError];
};

export const createDiscordClient = (
  options: CreateBotOptions
): ArchteturisClient => {
  const client = new Client({
    intents: [GatewayIntentBits.Guilds],
    ...options.clientOptions
  }) as ArchteturisClient;

  client.archteturis = {
    commands: new Collection(),
    cooldowns: new Collection(),
    errorHandlers: normalizeErrorHandlers(options.onError),
    logger: createLogger(),
    options
  };

  return client;
};