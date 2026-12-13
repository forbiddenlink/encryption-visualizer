import { describe, it, expect } from 'vitest';
import {
  AES_BLOCK_BYTES,
  generateAesKey,
  ecbEncryptBytes,
  cbcEncryptBytes,
  encryptRgbaPixels,
} from './ecb-image';

const KEY = new Uint8Array(16).map((_, i) => i + 1);
const IV = new Uint8Array(16).map((_, i) => 255 - i);

function blocks(bytes: Uint8Array): string[] {
  const out: string[] = [];
  for (let i = 0; i + AES_BLOCK_BYTES <= bytes.length; i += AES_BLOCK_BYTES) {
    out.push(Array.from(bytes.slice(i, i + AES_BLOCK_BYTES)).join(','));
  }
  return out;
}

// Three identical 16-byte blocks, then one different block.
function repeated(): Uint8Array {
  const same = new Uint8Array(16).fill(7);
  const other = new Uint8Array(16).fill(9);
  return new Uint8Array([...same, ...same, ...same, ...other]);
}

describe('generateAesKey', () => {
  it('returns 16 random bytes', () => {
    const a = generateAesKey();
    const b = generateAesKey();
    expect(a).toHaveLength(16);
    expect(Array.from(a)).not.toEqual(Array.from(b));
  });
});

describe('ecbEncryptBytes', () => {
  it('matches the FIPS 197 AES-128 known answer', async () => {
    const key = Uint8Array.from('000102030405060708090a0b0c0d0e0f'.match(/../g)!.map((h) => parseInt(h, 16)));
    const pt = Uint8Array.from('00112233445566778899aabbccddeeff'.match(/../g)!.map((h) => parseInt(h, 16)));
    const ct = await ecbEncryptBytes(pt, key);
    const hex = Array.from(ct, (b) => b.toString(16).padStart(2, '0')).join('');
    expect(hex).toBe('69c4e0d86a7b0430d8cdb78070b4c55a');
  });

  it('gives identical ciphertext blocks for identical plaintext blocks', async () => {
    const ct = blocks(await ecbEncryptBytes(repeated(), KEY));
    expect(ct[0]).toBe(ct[1]);
    expect(ct[1]).toBe(ct[2]);
    expect(ct[3]).not.toBe(ct[0]);
  });

  it('keeps the input length when it is not a multiple of 16', async () => {
    const out = await ecbEncryptBytes(new Uint8Array(37).fill(1), KEY);
    expect(out).toHaveLength(37);
  });

  it('rejects a key that is not 16 bytes', async () => {
    await expect(ecbEncryptBytes(new Uint8Array(16), new Uint8Array(5))).rejects.toThrow();
  });
});

describe('cbcEncryptBytes', () => {
  it('gives different ciphertext blocks for identical plaintext blocks', async () => {
    const ct = blocks(await cbcEncryptBytes(repeated(), KEY, IV));
    expect(new Set(ct.slice(0, 3)).size).toBe(3);
  });

  it('keeps the input length when it is not a multiple of 16', async () => {
    const out = await cbcEncryptBytes(new Uint8Array(37).fill(1), KEY, IV);
    expect(out).toHaveLength(37);
  });

  it('is deterministic for the same key and IV', async () => {
    const a = await cbcEncryptBytes(repeated(), KEY, IV);
    const b = await cbcEncryptBytes(repeated(), KEY, IV);
    expect(Array.from(a)).toEqual(Array.from(b));
  });
});

describe('encryptRgbaPixels', () => {
  function flatImage(pixels: number): Uint8ClampedArray {
    const data = new Uint8ClampedArray(pixels * 4);
    for (let i = 0; i < pixels; i++) {
      data.set([200, 30, 60, 255], i * 4);
    }
    return data;
  }

  it('encrypts RGB only and forces alpha to 255', async () => {
    const src = flatImage(64);
    src[3] = 128;
    const out = await encryptRgbaPixels(src, 'ecb', KEY, IV);
    expect(out).toHaveLength(src.length);
    for (let i = 3; i < out.length; i += 4) expect(out[i]).toBe(255);
  });

  it('ECB keeps repeats visible and CBC hides them on a flat image', async () => {
    // 768 RGB bytes = 48 blocks. A 3-byte pixel against a 16-byte block repeats
    // every 48 bytes, so a flat color gives 3 distinct plaintext blocks.
    const src = flatImage(256);
    const rgbBlocks = (rgba: Uint8ClampedArray) => {
      const rgb: number[] = [];
      for (let i = 0; i < rgba.length; i += 4) rgb.push(rgba[i], rgba[i + 1], rgba[i + 2]);
      return blocks(Uint8Array.from(rgb));
    };
    const ecb = rgbBlocks(await encryptRgbaPixels(src, 'ecb', KEY, IV));
    const cbc = rgbBlocks(await encryptRgbaPixels(src, 'cbc', KEY, IV));
    expect(new Set(ecb).size).toBe(3);
    expect(new Set(cbc).size).toBe(cbc.length);
  });
});
