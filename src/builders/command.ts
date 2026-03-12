import {
  ApplicationCommandOptionType,
  ApplicationCommandType,
  PermissionsBitField,
  type RESTPostAPIChatInputApplicationCommandsJSONBody
} from "discord.js";

import type {
  CommandDefinition,
  CommandInput,
  SubcommandInput
} from "../types/command.js";

const resolveDefaultMemberPermissions = (
  permissions: CommandInput["defaultMemberPermissions"]
): string | null | undefined => {
  if (permissions === undefined) {
    return undefined;
  }

  if (permissions === null) {
    return null;
  }

  return PermissionsBitField.resolve(permissions).toString();
};

const buildSubcommands = (
  subcommands: SubcommandInput[]
): RESTPostAPIChatInputApplicationCommandsJSONBody["options"] =>
  subcommands.map((subcommand) => ({
    type: ApplicationCommandOptionType.Subcommand,
    name: subcommand.name,
    description: subcommand.description,
    options: subcommand.options as unknown as RESTPostAPIChatInputApplicationCommandsJSONBody["options"]
  })) as RESTPostAPIChatInputApplicationCommandsJSONBody["options"];

export const command = (input: CommandInput): CommandDefinition => {
  if (input.options?.length && input.subcommands?.length) {
    throw new Error(
      `O comando "${input.name}" nao pode combinar options e subcommands no mesmo nivel.`
    );
  }

  if (!input.run && !input.subcommands?.length) {
    throw new Error(
      `O comando "${input.name}" precisa de um run() ou de pelo menos um subcommand.`
    );
  }

  return {
    ...input,
    toJSON(): RESTPostAPIChatInputApplicationCommandsJSONBody {
      return {
        type: ApplicationCommandType.ChatInput,
        name: input.name,
        description: input.description,
        options: input.subcommands?.length
          ? buildSubcommands(input.subcommands)
          : (input.options as RESTPostAPIChatInputApplicationCommandsJSONBody["options"]),
        contexts: input.contexts,
        dm_permission: input.dmPermission,
        default_member_permissions: resolveDefaultMemberPermissions(
          input.defaultMemberPermissions
        ),
        nsfw: input.nsfw
      };
    }
  };
};