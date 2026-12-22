import { DIAL_TEETH } from '@/lib/crypto/secret-machine';

/** Pitch diameter per tooth. Shared by both wheels, so their sizes are true to scale. */
export const MODULE = 7.2;
/** Direction from the dial centre to the gear centre, in degrees. */
const CONTACT = -45;
const FIRST_TOOTH = -90;
export const DIAL_STEP = 360 / DIAL_TEETH;

const rad = (degrees: number) => (degrees * Math.PI) / 180;
export const pitchRadius = (teeth: number) => (teeth * MODULE) / 2;

export function polar(radius: number, degrees: number): [number, number] {
  return [radius * Math.cos(rad(degrees)), radius * Math.sin(rad(degrees))];
}

export function gearPath(teeth: number): string {
  const step = 360 / teeth;
  const root = pitchRadius(teeth) - 1.1 * MODULE;
  const tip = pitchRadius(teeth) + 0.85 * MODULE;
  const points: string[] = [];
  for (let i = 0; i < teeth; i++) {
    const centre = FIRST_TOOTH + i * step;
    for (const [radius, offset] of [[root, -0.32], [tip, -0.14], [tip, 0.14], [root, 0.32]]) {
      points.push(polar(radius, centre + offset * step).map((n) => n.toFixed(2)).join(','));
    }
  }
  return `M${points.join('L')}Z`;
}

/** Offset that lifts the gear clear of the dial while the dial resets. */
export const lifted = (amount: number) => polar(2.4 * MODULE * amount, CONTACT);

/** Places both wheels in the smallest box that also holds the pointer and the lifted gear. */
export function layout(gearTeeth: number) {
  const [dx, dy] = polar(pitchRadius(DIAL_TEETH) + pitchRadius(gearTeeth), CONTACT);
  const [lx, ly] = lifted(1);
  const outer = (teeth: number) => pitchRadius(teeth) + MODULE;
  const pointer = 3 * MODULE;
  const left = Math.min(-outer(DIAL_TEETH), dx - outer(gearTeeth));
  const right = Math.max(outer(DIAL_TEETH), dx + lx + outer(gearTeeth));
  const top = Math.min(-outer(DIAL_TEETH) - pointer, dy + ly - outer(gearTeeth));
  const bottom = Math.max(outer(DIAL_TEETH), dy + outer(gearTeeth));
  const dial: [number, number] = [-left, -top];
  return { dial, gear: [dial[0] + dx, dial[1] + dy] as [number, number], width: right - left, height: bottom - top };
}

export const dialAngle = (teethMoved: number) => teethMoved * DIAL_STEP;

/** Gear rotation that keeps a gap facing each dial tooth. */
export function gearAngle(teethMoved: number, gearTeeth: number): number {
  const phase = (CONTACT - dialAngle(teethMoved) - FIRST_TOOTH) / DIAL_STEP;
  return CONTACT + 180 - FIRST_TOOTH - (360 / gearTeeth) * (0.5 - phase);
}
