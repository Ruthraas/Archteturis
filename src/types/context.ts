import type {
  ChatInputCommandInteraction,
  InteractionEditReplyOptions,
  InteractionReplyOptions,
  MessagePayload
} from "discord.js";

import type { ArchteturisClient } from "./client.js";

export type ReplyInput = string | MessagePayload | InteractionReplyOptions;
export type ReplyOptions = Omit<InteractionReplyOptions, "content">;

export interface Context {
  client: ArchteturisClient;
  raw: ChatInputCommandInteraction;
  user: ChatInputCommandInteraction["user"];
  guild: ChatInputCommandInteraction["guild"];
  channel: ChatInputCommandInteraction["channel"];
  options: ChatInputCommandInteraction["options"];
  subcommand: string | null;
  reply: (input: ReplyInput, options?: ReplyOptions) => Promise<unknown>;
  followUp: (input: ReplyInput, options?: ReplyOptions) => Promise<unknown>;
  editReply: (
    input: string | MessagePayload | InteractionEditReplyOptions
  ) => Promise<unknown>;
  getString: ChatInputCommandInteraction["options"]["getString"];
  getInteger: ChatInputCommandInteraction["options"]["getInteger"];
  getNumber: ChatInputCommandInteraction["options"]["getNumber"];
  getBoolean: ChatInputCommandInteraction["options"]["getBoolean"];
  getUser: ChatInputCommandInteraction["options"]["getUser"];
  getChannel: ChatInputCommandInteraction["options"]["getChannel"];
  getRole: ChatInputCommandInteraction["options"]["getRole"];
  getAttachment: ChatInputCommandInteraction["options"]["getAttachment"];
}