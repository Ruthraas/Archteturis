import {
  MessagePayload,
  type ChatInputCommandInteraction,
  type InteractionEditReplyOptions,
  type InteractionReplyOptions
} from "discord.js";

import type { ArchteturisClient } from "../types/client.js";
import type { Context, ReplyInput, ReplyOptions } from "../types/context.js";

const normalizeReply = (
  input: ReplyInput,
  options?: ReplyOptions
): MessagePayload | InteractionReplyOptions => {
  if (typeof input === "string") {
    return {
      ...options,
      content: input
    };
  }

  if (input instanceof MessagePayload) {
    return input;
  }

  return {
    ...options,
    ...input
  };
};

const normalizeEditReply = (
  input: string | MessagePayload | InteractionEditReplyOptions
): string | MessagePayload | InteractionEditReplyOptions =>
  typeof input === "string" ? { content: input } : input;

const getSubcommandName = (
  interaction: ChatInputCommandInteraction
): string | null => {
  try {
    return interaction.options.getSubcommand(false);
  } catch {
    return null;
  }
};

export const createContext = (
  client: ArchteturisClient,
  interaction: ChatInputCommandInteraction
): Context => ({
  client,
  raw: interaction,
  user: interaction.user,
  guild: interaction.guild,
  channel: interaction.channel,
  options: interaction.options,
  subcommand: getSubcommandName(interaction),
  reply: async (input, options) => {
    const payload = normalizeReply(input, options);

    if (interaction.deferred || interaction.replied) {
      return interaction.followUp(payload);
    }

    return interaction.reply(payload);
  },
  followUp: async (input, options) => interaction.followUp(normalizeReply(input, options)),
  editReply: async (input) => interaction.editReply(normalizeEditReply(input)),
  getString: interaction.options.getString.bind(interaction.options),
  getInteger: interaction.options.getInteger.bind(interaction.options),
  getNumber: interaction.options.getNumber.bind(interaction.options),
  getBoolean: interaction.options.getBoolean.bind(interaction.options),
  getUser: interaction.options.getUser.bind(interaction.options),
  getChannel: interaction.options.getChannel.bind(interaction.options),
  getRole: interaction.options.getRole.bind(interaction.options),
  getAttachment: interaction.options.getAttachment.bind(interaction.options)
});