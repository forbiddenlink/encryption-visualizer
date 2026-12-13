/**
 * Built-in demo image: a padlock drawn from flat colors, so it has the large
 * single-color regions that make the ECB leak easy to see. Pure pixel math,
 * no canvas needed, and no third-party artwork.
 */

export interface RgbaImage {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

const BACKGROUND = [241, 245, 249] as const;
const BODY = [30, 58, 138] as const;
const SHACKLE = [245, 158, 11] as const;
const KEYHOLE = [241, 245, 249] as const;

export function makePadlockImage(size = 128): RgbaImage {
  const data = new Uint8ClampedArray(size * size * 4);
  const s = size / 128; // design on a 128 grid, scale for other sizes

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x / s;
      const py = y / s;
      let color: readonly number[] = BACKGROUND;

      // Shackle: a thick arch whose legs run down behind the body.
      const dx = px - 64;
      const dy = py - 56;
      const dist = Math.hypot(dx, dy);
      const inArch = py <= 56 && dist <= 30 && dist >= 19;
      const inLegs = py > 56 && py < 66 && Math.abs(Math.abs(dx) - 24.5) <= 5.5;
      if (inArch || inLegs) color = SHACKLE;

      // Body.
      if (px >= 22 && px <= 106 && py >= 62 && py <= 116) color = BODY;

      // Keyhole: a circle with a slot below it.
      const hole = Math.hypot(px - 64, py - 84) <= 8;
      const slot = px >= 60 && px <= 68 && py > 84 && py <= 102;
      if (hole || slot) color = KEYHOLE;

      data.set([color[0], color[1], color[2], 255], (y * size + x) * 4);
    }
  }
  return { width: size, height: size, data };
}

/** Largest allowed long side for uploaded images. */
export const MAX_UPLOAD_SIDE = 160;

/**
 * Fit within `max` on the long side, never upscale, and snap the width down to
 * a multiple of 4 pixels so every 16-byte AES block stays inside one row.
 */
export function fitWithin(width: number, height: number, max = MAX_UPLOAD_SIDE) {
  const scale = Math.min(1, max / Math.max(width, height));
  const snapped = Math.max(4, Math.floor((width * scale) / 4) * 4);
  return {
    width: snapped,
    height: Math.max(1, Math.round(height * scale)),
  };
}
