type LogLevel = "info" | "error";

function write(level: LogLevel, message: string, details?: Record<string, unknown>): void {
  const prefix = `[${new Date().toISOString()}] [${level}]`;
  const suffix = details ? ` ${JSON.stringify(details)}` : "";
  if (level === "error") {
    console.error(`${prefix} ${message}${suffix}`);
    return;
  }

  console.log(`${prefix} ${message}${suffix}`);
}

export const logger = {
  info(message: string, details?: Record<string, unknown>): void {
    write("info", message, details);
  },
  error(message: string, details?: Record<string, unknown>): void {
    write("error", message, details);
  }
};
