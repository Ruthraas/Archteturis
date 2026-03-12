import type { Awaitable, ClientEvents } from "discord.js";

import type { ArchteturisClient } from "./client.js";

export interface EventInput<K extends keyof ClientEvents = keyof ClientEvents> {
  name: K;
  once?: boolean;
  run: (client: ArchteturisClient, ...args: ClientEvents[K]) => Awaitable<unknown>;
}

export interface EventDefinition<K extends keyof ClientEvents = keyof ClientEvents>
  extends EventInput<K> {}