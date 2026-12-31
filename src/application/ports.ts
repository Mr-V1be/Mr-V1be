import type { Availability } from "../domain/availability.js";

export type FontRole = "display" | "heading";

export interface TextStyle {
  readonly role: FontRole;
  readonly size: number;
  /** Extra space between letters, in em. */
  readonly letterSpacing?: number;
}

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Outline {
  /** SVG path data. It starts with an absolute move, so outlines can be joined into one path. */
  readonly d: string;
  /** Every point of the curves with their handles: the edges of what is really drawn, not of the advance width. */
  readonly points: readonly Point[];
}

/** Images are served by GitHub without access to web fonts, so every text becomes outlines. */
export interface TextOutliner {
  measure(text: string, style: TextStyle): number;
  outline(text: string, x: number, baseline: number, style: TextStyle): Outline;
}

export interface ImageSource {
  /** Returns the image as a data URI, so the SVG stays self-contained. */
  dataUri(path: string): Promise<string>;
}

export interface AvailabilityProbe {
  /** Asks every site and counts the ones that answered. */
  check(sites: readonly string[]): Promise<Availability>;
}

export interface Artifact {
  readonly path: string;
  readonly content: string;
}

export interface Publication {
  readonly written: readonly string[];
  readonly removed: readonly string[];
}

export interface ArtifactSink {
  /** Writes only what has changed, and removes the images that are not among the artifacts any more. */
  publish(artifacts: readonly Artifact[]): Promise<Publication>;
}
