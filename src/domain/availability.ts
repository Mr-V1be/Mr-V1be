/** How many of the monitored sites answered. */
export interface Availability {
  readonly up: number;
  readonly total: number;
}

/**
 * When nobody answers, the network of the generator is a likelier reason than all sites at once, so the picture claims
 * nothing.
 */
export function isConclusive({ up }: Availability): boolean {
  return up > 0;
}

/** Fills the numbers into a label such as "{up} of {total} sites online". */
export function describeAvailability(label: string, { up, total }: Availability): string {
  return label.replace("{up}", String(up)).replace("{total}", String(total));
}
