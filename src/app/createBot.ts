import { once } from "node:events";

import { MessageFlags, REST, Routes } from "discord.js";

import { createDiscordClient } from "./client.js";
import { loadCommands, loadEvents } from "./loader.js";
import { createContext } from "../core/context.js";
import type {
  ArchteturisClient,
  CreateBotOptions,
  ErrorMiddlewareResult
} from "../types/client.js";
import type { CommandDefinition } from "../types/command.js";
import type { ReplyInput } from "../types/context.js";

const registerSlashCommands = async (
  client: ArchteturisClient,
  token: string
): Promise<void> => {
  const applicationId = client.application?.id;

  if (!applicationId) {
    throw new Error("O ID da aplicacao do Discord nao ficou disponivel apos o login.");
  }

  const commands = client.archteturis.commands.map((command) => command.toJSON());
  const rest = new REST({ version: "10" }).setToken(token);

  await rest.put(Routes.applicationCommands(applicationId), {
    body: commands
  });

  client.archteturis.logger.info(`${commands.length} slash command(s) registrados com sucesso.`);
};

const isReplyPayload = (value: ErrorMiddlewareResult): value is ReplyInput =>
  typeof value === "string" || (typeof value === "object" && value !== null);

const sendErrorReply = async (
  client: ArchteturisClient,
  context: ReturnType<typeof createContext>,
  input: ReplyInput
): Promise<void> => {
  try {
    await context.reply(input);
  } catch (error) {
    client.archteturis.logger.error("Falha ao enviar a resposta de erro.", error);
  }
};

const runErrorMiddlewares = async (
  client: ArchteturisClient,
  command: CommandDefinition,
  context: ReturnType<typeof createContext>,
  error: unknown
): Promise<boolean> => {
  for (const middleware of client.archteturis.errorHandlers) {
    try {
      const result = await middleware({ client, command, context, error });

      if (result === true) {
        return true;
      }

      if (isReplyPayload(result)) {
        await sendErrorReply(client, context, result);
        return true;
      }
    } catch (middlewareError) {
      client.archteturis.logger.error(
        `Um middleware de erro falhou ao tratar o comando "${command.name}".`,
        middlewareError
      );
    }
  }

  return false;
};

const resolveCooldownKey = (
  command: CommandDefinition,
  context: ReturnType<typeof createContext>
): string => {
  const scope = command.cooldown?.escopo ?? "user";

  if (scope === "global") {
    return `${command.name}:global`;
  }

  if (scope === "guild") {
    return `${command.name}:guild:${context.guild?.id ?? "dm"}`;
  }

  if (scope === "channel") {
    return `${command.name}:channel:${context.channel?.id ?? "desconhecido"}`;
  }

  return `${command.name}:user:${context.user.id}`;
};

const handleCooldown = async (
  client: ArchteturisClient,
  command: CommandDefinition,
  context: ReturnType<typeof createContext>
): Promise<boolean> => {
  if (!command.cooldown) {
    return false;
  }

  const key = resolveCooldownKey(command, context);
  const now = Date.now();
  const expiresAt = client.archteturis.cooldowns.get(key) ?? 0;

  if (expiresAt > now) {
    const restante = Math.ceil((expiresAt - now) / 1000);
    const template =
      command.cooldown.mensagem ??
      client.archteturis.options.mensagemPadraoCooldown ??
      "Voce precisa aguardar {tempo}s para usar este comando novamente.";

    await context.reply({
      content: template.replaceAll("{tempo}", String(restante)),
      flags: MessageFlags.Ephemeral
    });

    return true;
  }

  client.archteturis.cooldowns.set(key, now + command.cooldown.segundos * 1000);
  return false;
};

const resolveCommandRunner = (
  command: CommandDefinition,
  context: ReturnType<typeof createContext>
): CommandDefinition["run"] => {
  if (context.subcommand && command.subcommands?.length) {
    const subcommand = command.subcommands.find(
      (item) => item.name === context.subcommand
    );

    if (!subcommand) {
      return undefined;
    }

    return subcommand.run;
  }

  return command.run;
};

const attachInteractionHandler = (client: ArchteturisClient): void => {
  client.on("interactionCreate", async (interaction) => {
    if (!interaction.isChatInputCommand()) {
      return;
    }

    const command = client.archteturis.commands.get(interaction.commandName);

    if (!command) {
      client.archteturis.logger.warn(
        `Comando desconhecido recebido: "${interaction.commandName}".`
      );
      return;
    }

    const context = createContext(client, interaction);
    const runner = resolveCommandRunner(command, context);

    if (!runner) {
      await context.reply({
        content: "Nenhum executor foi encontrado para este comando.",
        flags: MessageFlags.Ephemeral
      });
      return;
    }

    if (await handleCooldown(client, command, context)) {
      return;
    }

    try {
      await runner(context);
    } catch (error) {
      client.archteturis.logger.error(
        `O comando "${interaction.commandName}" falhou durante a execucao.`,
        error
      );

      const handled = await runErrorMiddlewares(client, command, context, error);

      if (!handled) {
        await sendErrorReply(client, context, {
          content: "Algo deu errado ao executar este comando.",
          flags: MessageFlags.Ephemeral
        });
      }
    }
  });
};

export const createBot = async (
  options: CreateBotOptions
): Promise<ArchteturisClient> => {
  const client = createDiscordClient(options);

  attachInteractionHandler(client);
  await loadCommands(client, options.commandsPath);
  await loadEvents(client, options.eventsPath);

  client.archteturis.logger.info("Iniciando login no Discord...");
  await client.login(options.token);

  if (!client.isReady()) {
    await once(client, "clientReady");
  }

  await registerSlashCommands(client, options.token);

  client.archteturis.logger.info("Inicializacao concluida com sucesso.");

  return client;
};