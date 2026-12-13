import "server-only";

type Level = "debug" | "info" | "warn" | "error";
const order: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 };

function threshold(): Level {
  const l = process.env.LOG_LEVEL as Level | undefined;
  return l && l in order ? l : "info";
}

// Pass ids / codes only. Never pass names, emails, phones or message bodies.
function log(level: Level, event: string, meta: Record<string, unknown> = {}) {
  if (order[level] < order[threshold()]) return;
  const line = JSON.stringify({ t: new Date().toISOString(), level, event, ...meta });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
}

export const logger = {
  debug: (e: string, m?: Record<string, unknown>) => log("debug", e, m),
  info: (e: string, m?: Record<string, unknown>) => log("info", e, m),
  warn: (e: string, m?: Record<string, unknown>) => log("warn", e, m),
  error: (e: string, m?: Record<string, unknown>) => log("error", e, m),
};
