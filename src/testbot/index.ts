import "dotenv/config";

import { fileURLToPath } from "node:url";

import { createBot } from "archteturis";
import { MessageFlags } from "discord.js";

const token = process.env.DISCORD_TOKEN;

if (!token) {
  throw new Error("A variavel DISCORD_TOKEN nao foi encontrada. Copie .env.example para .env e preencha o valor.");
}

const commandsPath = fileURLToPath(new URL("./commands", import.meta.url));
const eventsPath = fileURLToPath(new URL("./events", import.meta.url));

await createBot({
  token,
  commandsPath,
  eventsPath,
  mensagemPadraoCooldown: "Espere {tempo}s antes de usar este comando de novo.",
  onError: async ({ error, client }) => {
    client.archteturis.logger.error("Erro capturado pelo middleware global.", error);

    return {
      content: "Ocorreu um erro interno ao executar o comando.",
      flags: MessageFlags.Ephemeral
    };
  }
});