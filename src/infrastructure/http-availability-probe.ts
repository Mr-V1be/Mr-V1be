import { setTimeout as pause } from "node:timers/promises";
import type { AvailabilityProbe } from "../application/ports.js";
import type { Availability } from "../domain/availability.js";
import type { Logger } from "./logger.js";

const TIMEOUT_MS = 10_000;
/** Pauses before the second and the third attempt: long enough for a site to come back after a restart. */
const RETRY_PAUSES_MS = [4_000, 12_000] as const;

/** A site counts as online when it answers with a success status. */
export class HttpAvailabilityProbe implements AvailabilityProbe {
  constructor(private readonly logger: Logger) {}

  async check(sites: readonly string[]): Promise<Availability> {
    const answers = await Promise.all(sites.map((site) => this.answersInTime(site)));
    return { up: answers.filter(Boolean).length, total: sites.length };
  }

  private async answersInTime(site: string): Promise<boolean> {
    if (await this.answers(site)) return true;
    for (const milliseconds of RETRY_PAUSES_MS) {
      await pause(milliseconds);
      if (await this.answers(site)) return true;
    }
    return false;
  }

  private async answers(site: string): Promise<boolean> {
    try {
      const response = await fetch(site, { signal: AbortSignal.timeout(TIMEOUT_MS) });
      await response.body?.cancel();
      if (!response.ok) this.logger.warn("site.unavailable", { site, status: response.status });
      return response.ok;
    } catch (error) {
      this.logger.warn("site.unavailable", { site, error: describe(error) });
      return false;
    }
  }
}

/** `fetch` hides the reason, such as a refused connection or an unknown host, in the cause. */
function describe(error: unknown): string {
  if (!(error instanceof Error)) return String(error);
  return error.cause === undefined ? error.message : `${error.message}: ${describe(error.cause)}`;
}
