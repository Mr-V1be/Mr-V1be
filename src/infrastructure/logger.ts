export type LogFields = Readonly<Record<string, unknown>>;
type Log = (event: string, fields?: LogFields) => void;

export interface Logger {
  readonly info: Log;
  readonly warn: Log;
  readonly error: Log;
}

const log =
  (level: keyof Logger): Log =>
  (event, fields = {}) =>
    console[level](JSON.stringify({ level, event, ...fields }));

/** One JSON line per event, readable in the Actions log and by any log tooling. */
export const jsonLogger: Logger = { info: log("info"), warn: log("warn"), error: log("error") };
