export { createBot } from "./app/createBot.js";
export { command } from "./builders/command.js";
export { event } from "./builders/event.js";

export type {
  ArchteturisClient,
  CreateBotOptions,
  ErrorMiddleware,
  ErrorMiddlewarePayload,
  ErrorMiddlewareResult
} from "./types/client.js";
export type {
  CommandDefinition,
  CommandInput,
  CooldownOptions,
  SubcommandInput
} from "./types/command.js";
export type { Context, ReplyInput, ReplyOptions } from "./types/context.js";
export type { EventDefinition, EventInput } from "./types/event.js";