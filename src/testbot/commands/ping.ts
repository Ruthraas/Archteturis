import { command } from "archteturis";
import { ApplicationCommandOptionType, MessageFlags } from "discord.js";

export default command({
  name: "ping",
  description: "Comando de exemplo com opcoes, subcomandos e cooldown.",
  cooldown: {
    segundos: 5,
    escopo: "user",
    mensagem: "Calma ai. Tente novamente em {tempo}s."
  },
  async run(context) {
    await context.reply({
      content: "Pong! Use `/ping simples` ou `/ping eco texto:alguma-coisa` para testar os subcomandos.",
      flags: MessageFlags.Ephemeral
    });
  },
  subcommands: [
    {
      name: "simples",
      description: "Responde com Pong!",
      async run(context) {
        await context.reply({
          content: "Pong!",
          flags: MessageFlags.Ephemeral
        });
      }
    },
    {
      name: "eco",
      description: "Repete um texto enviado por voce.",
      options: [
        {
          type: ApplicationCommandOptionType.String,
          name: "texto",
          description: "Texto que sera repetido",
          required: true
        }
      ],
      async run(context) {
        const texto = context.getString("texto", true);

        await context.reply({
          content: `Eco: ${texto}`
        });
      }
    }
  ]
});