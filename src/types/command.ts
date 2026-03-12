import type {
  ApplicationCommandOptionData,
  ApplicationCommandSubCommandData,
  Awaitable,
  InteractionContextType,
  PermissionResolvable,
  RESTPostAPIChatInputApplicationCommandsJSONBody
} from "discord.js";

import type { Context } from "./context.js";

export interface CooldownOptions {
  segundos: number;
  escopo?: "user" | "guild" | "channel" | "global";
  mensagem?: string;
}

export interface SubcommandInput {
  name: string;
  description: string;
  options?: ApplicationCommandSubCommandData["options"];
  run: (context: Context) => Awaitable<unknown>;
}

export interface CommandInput {
  name: string;
  description: string;
  options?: ApplicationCommandOptionData[];
  subcommands?: SubcommandInput[];
  contexts?: InteractionContextType[];
  defaultMemberPermissions?: PermissionResolvable | null;
  dmPermission?: boolean;
  nsfw?: boolean;
  cooldown?: CooldownOptions;
  run?: (context: Context) => Awaitable<unknown>;
}

export interface CommandDefinition extends CommandInput {
  toJSON(): RESTPostAPIChatInputApplicationCommandsJSONBody;
}