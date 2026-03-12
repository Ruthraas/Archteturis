const RESET = "\u001b[0m";
const COLORS = {
  azul: "\u001b[34m",
  amarelo: "\u001b[33m",
  vermelho: "\u001b[31m",
  cinza: "\u001b[90m"
} as const;

export type LogLevel = "info" | "warn" | "error";

export interface Logger {
  info(message: string): void;
  warn(message: string): void;
  error(message: string, error?: unknown): void;
}

const colorByLevel: Record<LogLevel, string> = {
  info: COLORS.azul,
  warn: COLORS.amarelo,
  error: COLORS.vermelho
};

const format = (level: Uppercase<LogLevel>, message: string, color: string): string => {
  const timestamp = `${COLORS.cinza}${new Date().toISOString()}${RESET}`;
  return `${timestamp} ${color}[Archteturis:${level}]${RESET} ${message}`;
};

export const createLogger = (): Logger => ({
  info(message) {
    console.log(format("INFO", message, colorByLevel.info));
  },
  warn(message) {
    console.warn(format("WARN", message, colorByLevel.warn));
  },
  error(message, error) {
    console.error(format("ERROR", message, colorByLevel.error));

    if (error) {
      console.error(error);
    }
  }
});