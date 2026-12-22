import { computePublicKey, computeSharedSecret } from './diffie-hellman';

/** Teeth on the dial. A prime, so repeated turns of the starter gear visit every number. */
export const DIAL_TEETH = 29;
/** Teeth on the public starter gear. A primitive root of 29. */
export const STARTER_TEETH = 11;
/** A gear with fewer teeth than this cannot be drawn so that it meshes. */
export const MIN_GEAR_TEETH = 6;
export const MAX_SECRET = DIAL_TEETH - 2;

export interface CrankStep {
  /** Dial reading before the crank, which is also how many turns the gear makes. */
  turns: number;
  /** Total teeth the dial is pushed forward. */
  teethMoved: number;
  /** Complete trips round the dial. */
  wraps: number;
  /** Dial reading after the crank. */
  reading: number;
}

/** One crank: reset the dial to 0, then turn the gear once for each unit of the old reading. */
export function crank(reading: number, gearTeeth: number): CrankStep {
  const teethMoved = reading * gearTeeth;
  return {
    turns: reading,
    teethMoved,
    wraps: Math.floor(teethMoved / DIAL_TEETH),
    reading: teethMoved % DIAL_TEETH,
  };
}

export function publicNumber(secret: number): number {
  return computePublicKey(STARTER_TEETH, secret, DIAL_TEETH);
}

export function sharedNumber(theirPublicNumber: number, mySecret: number): number {
  return computeSharedSecret(theirPublicNumber, mySecret, DIAL_TEETH);
}

export function isCuttableGear(teeth: number): boolean {
  return Number.isInteger(teeth) && teeth >= MIN_GEAR_TEETH && teeth < DIAL_TEETH;
}

/** Secrets whose public number is big enough to become the other person's gear. */
export const USABLE_SECRETS: readonly number[] = Array.from({ length: MAX_SECRET }, (_, i) => i + 1)
  .filter((secret) => isCuttableGear(publicNumber(secret)));

/** Reads a public number from a link. Anything that is not a cuttable gear is ignored. */
export function parseGear(value: string | null): number | null {
  if (value === null || !/^\d{1,2}$/.test(value)) return null;
  const teeth = Number(value);
  return isCuttableGear(teeth) ? teeth : null;
}

/** Checks a crank count the person typed in against the public number it should have produced. */
export function isSecretFor(secret: number, publicGear: number): boolean {
  return Number.isInteger(secret) && secret > 0 && isCuttableGear(publicGear) && publicNumber(secret) === publicGear;
}

/** Tries 1, 2, 3... cranks until the starter gear lands on the target. */
export function crackByCranking(target: number): number | null {
  let reading = 1;
  for (let cranks = 1; cranks < DIAL_TEETH; cranks++) {
    reading = crank(reading, STARTER_TEETH).reading;
    if (reading === target) return cranks;
  }
  return null;
}

const WORDS = [
  'Acorn', 'Bell', 'Candle', 'Drum', 'Ember', 'Fern', 'Goose', 'Harbor', 'Ink', 'Juniper',
  'Kite', 'Lantern', 'Marble', 'Needle', 'Orchard', 'Pepper', 'Quilt', 'River', 'Saddle', 'Thimble',
  'Umbrella', 'Violin', 'Walnut', 'Xylophone', 'Yarn', 'Zipper', 'Anchor', 'Button',
] as const;

/** A word for each dial reading from 1 to 28, so two people can compare results out loud. */
export function wordFor(reading: number): string {
  return WORDS[reading - 1] ?? '';
}

export const timesText = (count: number): string => `${count} ${count === 1 ? 'time' : 'times'}`;
