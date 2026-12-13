import { describe, it, expect } from 'vitest';
import {
  AES_BLOCK_BYTES,
  generateAesKey,
  ecbEncryptBytes,
  cbcEncryptBytes,
  ctrEncryptBytes,
  groupIdenticalBlocks,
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

describe('ctrEncryptBytes', () => {
  it('gives different ciphertext blocks for identical plaintext blocks', async () => {
    const ct = blocks(await ctrEncryptBytes(repeated(), KEY, IV));
    expect(new Set(ct.slice(0, 3)).size).toBe(3);
  });

  it('keeps the input length', async () => {
    expect(await ctrEncryptBytes(new Uint8Array(37), KEY, IV)).toHaveLength(37);
  });
});

describe('encryptRgbaPixels', () => {
  function flatImage(pixels: number): Uint8ClampedArray {
    const data = new Uint8ClampedArray(pixels * 4);
    for (let i = 0; i < pixels; i++) data.set([200, 30, 60, 255], i * 4);
    return data;
  }

  it('forces alpha to 255 and keeps the length', async () => {
    const src = flatImage(64);
    src[3] = 128;
    const out = await encryptRgbaPixels(src, 'ecb', KEY, IV);
    expect(out).toHaveLength(src.length);
    for (let i = 3; i < out.length; i += 4) expect(out[i]).toBe(255);
  });

  it('ECB turns a flat region into one repeating block at pixel-aligned offsets', async () => {
    // 256 flat pixels = 64 blocks of exactly 4 identical pixels each.
    const out = await encryptRgbaPixels(flatImage(256), 'ecb', KEY, IV);
    const { counts } = groupIdenticalBlocks(out);
    expect(counts).toHaveLength(1);
    expect(counts[0]).toBe(64);
  });

  it('keeps an outline: two flat colors give exactly two ECB blocks', async () => {
    const src = flatImage(64);
    for (let p = 32; p < 64; p++) src.set([10, 20, 200, 255], p * 4);
    const { counts } = groupIdenticalBlocks(await encryptRgbaPixels(src, 'ecb', KEY, IV));
    expect(Array.from(counts).sort()).toEqual([8, 8]);
  });

  it('CBC and CTR give every block of a flat region a different ciphertext', async () => {
    for (const mode of ['cbc', 'ctr'] as const) {
      const { counts } = groupIdenticalBlocks(await encryptRgbaPixels(flatImage(256), mode, KEY, IV));
      expect(counts).toHaveLength(64);
    }
  });
});

describe('groupIdenticalBlocks', () => {
  it('assigns shared ids to equal blocks and counts them', () => {
    const data = new Uint8ClampedArray(48);
    data.fill(5, 0, 16);
    data.fill(9, 16, 32);
    data.fill(5, 32, 48);
    const { ids, counts } = groupIdenticalBlocks(data);
    expect(Array.from(ids)).toEqual([0, 1, 0]);
    expect(Array.from(counts)).toEqual([2, 1]);
  });
});
