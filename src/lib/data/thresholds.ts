/** Scanner scores go from 0 to 1. */

/** Below this, a find is left out: too often wrong. Going under 0.25 changes nothing: the models stop there. */
export const SHOW_SCORE = 0.3;

/** From here on, a part counts as confirmed and the person isn't asked about it. */
export const CONFIRMED_SCORE = 0.75;
