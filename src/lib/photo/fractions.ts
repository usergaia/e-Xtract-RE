import type { Point } from '#lib/contracts/part.ts';

/** Places in a photo are fractions of it, from 0 to 1. This is what every screen needs to draw them. */

export const PERCENT = 100;

/** For CSS: 0.5 becomes "50%". */
export const toPercent = (fraction: number) => `${fraction * PERCENT}%`;

export const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** For lines and shapes in an SVG with a viewBox of 1 x 1. */
export const svgPoints = (points: readonly Point[]) => points.map((point) => point.join()).join(' ');
