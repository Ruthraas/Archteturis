import type { Client, ClientOptions, Collection } from "discord.js";

import type { CommandDefinition } from "./command.js";
import type { Context, ReplyInput } from "./context.js";
import type { Logger } from "../utils/logger.js";

export interface ErrorMiddlewarePayload {
  client: ArchteturisClient;
  command: CommandDefinition;
  context: Context;
  error: unknown;
}

export type ErrorMiddlewareResult = void | boolean | ReplyInput;

export type ErrorMiddleware = (
  payload: ErrorMiddlewarePayload
) => Promise<ErrorMiddlewareResult> | ErrorMiddlewareResult;

export interface CreateBotOptions {
  token: string;
  commandsPath: string;
  eventsPath: string;
  clientOptions?: ClientOptions;
  onError?: ErrorMiddleware | ErrorMiddleware[];
  mensagemPadraoCooldown?: string;
}

export interface ArchteturisRuntime {
  commands: Collection<string, CommandDefinition>;
  cooldowns: Collection<string, number>;
  errorHandlers: ErrorMiddleware[];
  logger: Logger;
  options: CreateBotOptions;
}

export type ArchteturisClient = Client & {
  archteturis: ArchteturisRuntime;
};