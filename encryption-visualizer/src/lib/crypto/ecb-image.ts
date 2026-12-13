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

/** AES-128 CTR. Output has the same length as the input. */
export async function ctrEncryptBytes(
  data: Uint8Array,
  key: Uint8Array,
  counter: Uint8Array
): Promise<Uint8Array> {
  requireLength(counter, 'Counter');
  requireLength(key, 'Key');
  const cryptoKey = await crypto.subtle.importKey('raw', key as BufferSource, { name: 'AES-CTR' }, false, [
    'encrypt',
  ]);
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-CTR', counter: counter as BufferSource, length: 64 },
    cryptoKey,
    data as BufferSource
  );
  return new Uint8Array(ct);
}

export type ImageMode = 'ecb' | 'cbc' | 'ctr';

/** Pixels per 16-byte block when each pixel is 4 bytes (RGBA). */
export const PIXELS_PER_BLOCK = AES_BLOCK_BYTES / 4;

/**
 * Encrypt RGBA pixel data (4 bytes per pixel) and write the bytes back as
 * pixels. Plaintext alpha is 255 and output alpha is forced to 255, so every
 * flat-color region of 4 pixels is exactly one AES block of identical bytes.
 * That gives ECB one repeating ciphertext block per flat region, and a crisp
 * outline. Width should be a multiple of 4 so blocks do not straddle rows.
 */
export async function encryptRgbaPixels(
  rgba: Uint8ClampedArray,
  mode: ImageMode,
  key: Uint8Array,
  iv: Uint8Array
): Promise<Uint8ClampedArray> {
  const plain = new Uint8Array(rgba);
  for (let i = 3; i < plain.length; i += 4) plain[i] = 255;
  let enc: Uint8Array;
  if (mode === 'ecb') enc = await ecbEncryptBytes(plain, key);
  else if (mode === 'cbc') enc = await cbcEncryptBytes(plain, key, iv);
  else enc = await ctrEncryptBytes(plain, key, iv);
  const out = new Uint8ClampedArray(enc);
  for (let i = 3; i < out.length; i += 4) out[i] = 255;
  return out;
}

export interface BlockGroups {
  /** Group id for each 16-byte block, in reading order. */
  ids: Uint32Array;
  /** How many blocks share each group id. */
  counts: Uint32Array;
}

/** Group identical 16-byte blocks of RGB data (alpha is constant 255). */
export function groupIdenticalBlocks(rgba: Uint8ClampedArray): BlockGroups {
  const blockCount = Math.floor(rgba.length / AES_BLOCK_BYTES);
  const ids = new Uint32Array(blockCount);
  const seen = new Map<string, number>();
  const counts: number[] = [];
  for (let b = 0; b < blockCount; b++) {
    const key = Array.prototype.join.call(
      rgba.subarray(b * AES_BLOCK_BYTES, (b + 1) * AES_BLOCK_BYTES),
      ','
    );
    let id = seen.get(key);
    if (id === undefined) {
      id = counts.length;
      seen.set(key, id);
      counts.push(0);
    }
    counts[id]++;
    ids[b] = id;
  }
  return { ids, counts: Uint32Array.from(counts) };
}
