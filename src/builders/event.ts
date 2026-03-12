import type { ClientEvents } from "discord.js";

import type { EventDefinition, EventInput } from "../types/event.js";

export const event = <K extends keyof ClientEvents>(
  input: EventInput<K>
): EventDefinition<K> => input;