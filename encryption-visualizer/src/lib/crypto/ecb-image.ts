/**
 * Byte-level AES-128 ECB and CBC for the ECB penguin image demo.
 * Real AES through Web Crypto. Web Crypto has no ECB, so ECB encrypts each
 * 16-byte block on its own with CBC and an all-zero IV, which is one raw AES
 * block encryption (C = E(P xor 0)). Educational use only.
 */

export const AES_BLOCK_BYTES = 16;

const ZERO_IV = new Uint8Array(AES_BLOCK_BYTES);

export function generateAesKey(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(AES_BLOCK_BYTES));
}

function requireLength(bytes: Uint8Array, name: string): void {
  if (bytes.length !== AES_BLOCK_BYTES) {
    throw new RangeError(`${name} must be ${AES_BLOCK_BYTES} bytes for AES-128`);
  }
}

function importKey(key: Uint8Array): Promise<CryptoKey> {
  requireLength(key, 'Key');
  return crypto.subtle.importKey('raw', key as BufferSource, { name: 'AES-CBC' }, false, ['encrypt']);
}

/** Zero-pad to a whole number of blocks so trailing bytes still get encrypted. */
function padToBlocks(data: Uint8Array): Uint8Array {
  const padded = new Uint8Array(Math.ceil(data.length / AES_BLOCK_BYTES) * AES_BLOCK_BYTES);
  padded.set(data);
  return padded;
}

/** AES-128 ECB. Output has the same length as the input. */
export async function ecbEncryptBytes(data: Uint8Array, key: Uint8Array): Promise<Uint8Array> {
  const cryptoKey = await importKey(key);
  const padded = padToBlocks(data);
  const out = new Uint8Array(padded.length);
  const jobs: Promise<void>[] = [];
  for (let offset = 0; offset < padded.length; offset += AES_BLOCK_BYTES) {
    const block = padded.slice(offset, offset + AES_BLOCK_BYTES);
    jobs.push(
      crypto.subtle
        .encrypt({ name: 'AES-CBC', iv: ZERO_IV as BufferSource }, cryptoKey, block as BufferSource)
        .then((ct) => {
          // Output is the block plus one PKCS#7 padding block; keep the first.
          out.set(new Uint8Array(ct, 0, AES_BLOCK_BYTES), offset);
        })
    );
  }
  await Promise.all(jobs);
  return out.slice(0, data.length);
}

/** AES-128 CBC. Output has the same length as the input (padding block dropped). */
export async function cbcEncryptBytes(
  data: Uint8Array,
  key: Uint8Array,
  iv: Uint8Array
): Promise<Uint8Array> {
  requireLength(iv, 'IV');
  const cryptoKey = await importKey(key);
  const padded = padToBlocks(data);
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-CBC', iv: iv as BufferSource },
    cryptoKey,
    padded as BufferSource
  );
  return new Uint8Array(ct, 0, data.length).slice();
}

export type ImageMode = 'ecb' | 'cbc';

/**
 * Encrypt the RGB bytes of RGBA pixel data and write them back as pixels.
 * Alpha is forced to 255 so every ciphertext byte shows up as color.
 */
export async function encryptRgbaPixels(
  rgba: Uint8ClampedArray,
  mode: ImageMode,
  key: Uint8Array,
  iv: Uint8Array
): Promise<Uint8ClampedArray> {
  const pixels = rgba.length / 4;
  const rgb = new Uint8Array(pixels * 3);
  for (let p = 0; p < pixels; p++) {
    rgb[p * 3] = rgba[p * 4];
    rgb[p * 3 + 1] = rgba[p * 4 + 1];
    rgb[p * 3 + 2] = rgba[p * 4 + 2];
  }
  const enc = mode === 'ecb' ? await ecbEncryptBytes(rgb, key) : await cbcEncryptBytes(rgb, key, iv);
  const out = new Uint8ClampedArray(rgba.length);
  for (let p = 0; p < pixels; p++) {
    out[p * 4] = enc[p * 3];
    out[p * 4 + 1] = enc[p * 3 + 1];
    out[p * 4 + 2] = enc[p * 3 + 2];
    out[p * 4 + 3] = 255;
  }
  return out;
}
