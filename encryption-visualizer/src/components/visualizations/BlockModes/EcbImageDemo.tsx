import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ImageUp, KeyRound, RotateCcw } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import {
  PIXELS_PER_BLOCK,
  encryptRgbaPixels,
  generateAesKey,
  groupIdenticalBlocks,
  type ImageMode,
} from '@/lib/crypto/ecb-image';
import { fitWithin, makePadlockImage, type RgbaImage } from './ecbImageSample';

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

const MODE_LABEL: Record<ImageMode, string> = { ecb: 'ECB', cbc: 'CBC', ctr: 'CTR' };
const MODES: ImageMode[] = ['ecb', 'cbc', 'ctr'];

type Encrypted = Record<ImageMode, RgbaImage | null>;
type View = 'compare' | 'explore';

/** Decode an uploaded file, downscale it to at most 160px, width a multiple of 4. */
async function loadUpload(file: File): Promise<RgbaImage> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const { width, height } = fitWithin(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    // Flatten transparency onto white so alpha does not change the comparison.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    return { width, height, data };
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface PanelProps {
  label: string;
  note: string;
  image: RgbaImage | null;
  fade: boolean;
  showGrid: boolean;
  /** Enable the block inspector (hover, tap, or arrow keys). */
  inspect?: boolean;
}

const Panel: React.FC<PanelProps> = ({ label, note, image, fade, showGrid, inspect = false }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const highlightRef = useRef<HTMLCanvasElement>(null);
  const captionId = useId();
  // Selection is tied to the image it was made on, so a new image clears it.
  const [pick, setPick] = useState<{ image: RgbaImage | null; index: number | null }>({ image: null, index: null });
  const selected = pick.image === image ? pick.index : null;
  const setSelected = (next: number | null | ((cur: number | null) => number | null)) =>
    setPick((p) => {
      const cur = p.image === image ? p.index : null;
      return { image, index: typeof next === 'function' ? next(cur) : next };
    });

  const width = image?.width ?? 128;
  const height = image?.height ?? 128;
  const blocksPerRow = Math.max(1, Math.floor(width / PIXELS_PER_BLOCK));

  const groups = useMemo(() => (inspect && image ? groupIdenticalBlocks(image.data) : null), [inspect, image]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    ctx.putImageData(new ImageData(new Uint8ClampedArray(image.data), image.width, image.height), 0, 0);
  }, [image]);

  useEffect(() => {
    const canvas = highlightRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;
    canvas.width = width;
    canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    if (!groups || selected === null || selected >= groups.ids.length) return;
    const target = groups.ids[selected];
    ctx.fillStyle = 'rgba(250, 204, 21, 0.9)';
    for (let b = 0; b < groups.ids.length; b++) {
      if (groups.ids[b] !== target) continue;
      ctx.fillRect((b % blocksPerRow) * PIXELS_PER_BLOCK, Math.floor(b / blocksPerRow), PIXELS_PER_BLOCK, 1);
    }
    // The chosen block itself in white, so it stays distinct from its twins.
    ctx.fillStyle = '#ffffff';
    ctx.fillRect((selected % blocksPerRow) * PIXELS_PER_BLOCK, Math.floor(selected / blocksPerRow), PIXELS_PER_BLOCK, 1);
  }, [groups, selected, image, width, height, blocksPerRow]);

  const blockAt = (event: React.PointerEvent<HTMLDivElement>): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    const cx = Math.min(blocksPerRow - 1, Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * blocksPerRow)));
    const cy = Math.min(height - 1, Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * height)));
    return cy * blocksPerRow + cx;
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (!groups) return;
    const total = groups.ids.length;
    const delta: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: blocksPerRow,
      ArrowUp: -blocksPerRow,
    };
    if (!(event.key in delta)) return;
    event.preventDefault();
    setSelected((cur) => Math.min(total - 1, Math.max(0, (cur ?? 0) + delta[event.key])));
  };

  const count = groups && selected !== null ? groups.counts[groups.ids[selected]] : null;

  return (
    <m.figure
      aria-labelledby={captionId}
      className="min-w-0 text-center"
      initial={fade ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: fade ? 0.3 : 0 }}
    >
      {/* Keyboard and pointer inspector. Arrow keys move between blocks. */}
      <div
        className="relative mx-auto w-full max-w-[520px] rounded-lg border border-slate-200 dark:border-white/10 overflow-hidden bg-slate-100 dark:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        style={{ aspectRatio: `${width} / ${height}` }}
        {...(inspect
          ? {
              role: 'group',
              tabIndex: 0,
              'aria-label': `${label} blocks. Use the arrow keys to inspect 16-byte blocks.`,
              onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => setSelected(blockAt(e)),
              onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => setSelected(blockAt(e)),
              onPointerLeave: (e: React.PointerEvent<HTMLDivElement>) => {
                if (e.pointerType === 'mouse') setSelected(null);
              },
              onFocus: () => setSelected((cur) => cur ?? 0),
              onBlur: () => setSelected(null),
              onKeyDown,
            }
          : {})}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`${label} image`}
          width={width}
          height={height}
          style={{ imageRendering: 'pixelated' }}
          className="absolute inset-0 block h-full w-full"
        />
        <canvas
          ref={highlightRef}
          aria-hidden="true"
          width={width}
          height={height}
          style={{ imageRendering: 'pixelated' }}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
        {showGrid && (
          <div
            aria-hidden="true"
            data-testid="block-grid"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(15,23,42,0.55) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,23,42,0.3) 1px, transparent 1px)',
              backgroundSize: `${(PIXELS_PER_BLOCK / width) * 100}% 100%, 100% ${100 / height}%`,
            }}
          />
        )}
      </div>
      <figcaption id={captionId} className="mt-2 text-base font-semibold text-slate-900 dark:text-white">
        {label}
        <span className="block text-sm font-normal text-slate-600 dark:text-slate-400">{note}</span>
      </figcaption>
      {inspect && (
        <p aria-live="polite" className="mt-1 min-h-[2.5rem] text-sm text-slate-700 dark:text-slate-300">
          {count === null
            ? 'Hover, tap, or use arrow keys on a block to see how often it repeats.'
            : `This block appears ${count.toLocaleString()} ${count === 1 ? 'time' : 'times'}${
                count > 1 ? ': same input, same output.' : '.'
              }`}
        </p>
      )}
    </m.figure>
  );
};

export const EcbImageDemo: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [source, setSource] = useState<RgbaImage>(() => makePadlockImage());
  const [isCustom, setIsCustom] = useState(false);
  const [key, setKey] = useState<Uint8Array>(() => generateAesKey());
  const [iv, setIv] = useState<Uint8Array>(() => generateAesKey());
  const [enc, setEnc] = useState<Encrypted>({ ecb: null, cbc: null, ctr: null });
  const [view, setView] = useState<View>('compare');
  const [mode, setMode] = useState<ImageMode>('ecb');
  const [showGrid, setShowGrid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const { width, height, data } = source;
    Promise.all(MODES.map((md) => encryptRgbaPixels(data, md, key, iv)))
      .then((out) => {
        if (cancelled) return;
        setEnc({
          ecb: { width, height, data: out[0] },
          cbc: { width, height, data: out[1] },
          ctr: { width, height, data: out[2] },
        });
      })
      .catch(() => {
        if (!cancelled) setError('Encryption failed in this browser.');
      });
    return () => {
      cancelled = true;
    };
  }, [source, key, iv]);

  const newKey = useCallback(() => {
    setKey(generateAesKey());
    setIv(generateAesKey());
  }, []);

  const onFile = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setSource(await loadUpload(file));
      setIsCustom(true);
      setError(null);
    } catch {
      setError('That file could not be read as an image. Try a PNG or JPEG.');
    }
  }, []);

  const reset = () => {
    setSource(makePadlockImage());
    setIsCustom(false);
    setError(null);
  };

  const fade = !reducedMotion;
  const chip = (active: boolean) =>
    `px-4 py-2 text-sm font-medium rounded-lg border transition-colors ${
      active
        ? 'bg-[var(--action)] text-white border-[var(--accent)]'
        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200 dark:bg-cyber-surface dark:text-slate-300 dark:border-cyber-border dark:hover:bg-slate-800'
    }`;

  return (
    <section
      aria-labelledby="ecb-image-demo-heading"
      className="border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-6 space-y-5"
    >
      <div>
        <h3 id="ecb-image-demo-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          See the leak on an image
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          The same image, encrypted with the same AES-128 key. Compare the outlines, then point at a block in
          the ECB image.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div role="group" aria-label="View" className="flex gap-2">
          <button type="button" aria-pressed={view === 'compare'} onClick={() => setView('compare')} className={chip(view === 'compare')}>
            Compare all
          </button>
          <button type="button" aria-pressed={view === 'explore'} onClick={() => setView('explore')} className={chip(view === 'explore')}>
            One mode
          </button>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
          <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} className="h-4 w-4 accent-[var(--action)]" />
          Block grid (16 bytes = 4 pixels)
        </label>
      </div>

      {view === 'compare' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Panel label="Original" note="Plain pixels" image={source} fade={false} showGrid={showGrid} />
          <Panel label="ECB" note="Each block on its own" image={enc.ecb} fade={fade} showGrid={showGrid} inspect />
          <Panel label="CBC" note="Blocks chained" image={enc.cbc} fade={fade} showGrid={showGrid} inspect />
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Panel label="Original" note="Plain pixels" image={source} fade={false} showGrid={showGrid} />
            <Panel
              label={`Encrypted (${MODE_LABEL[mode]})`}
              note={`AES-128 in ${MODE_LABEL[mode]} mode`}
              image={enc[mode]}
              fade={false}
              showGrid={showGrid}
              inspect
            />
          </div>
          <div role="group" aria-label="Mode" className="flex justify-center gap-2">
            {MODES.map((md) => (
              <button key={md} type="button" aria-pressed={mode === md} onClick={() => setMode(md)} className={chip(mode === md)}>
                {MODE_LABEL[md]}
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="text-sm text-slate-700 dark:text-slate-300">
        ECB encrypts every 16-byte block on its own, so the same input block always gives the same output block.
        That is why the outline survives. CBC and CTR change every block, so repeats disappear.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={newKey} className="btn-secondary py-2 text-sm">
          <KeyRound className="w-4 h-4" aria-hidden="true" />
          New key
        </button>
        <label className="btn-secondary py-2 text-sm cursor-pointer focus-within:ring-2 focus-within:ring-[var(--accent)]">
          <ImageUp className="w-4 h-4" aria-hidden="true" />
          Upload an image
          <input type="file" accept="image/*" onChange={onFile} className="sr-only" />
        </label>
        {isCustom && (
          <button type="button" onClick={reset} className="btn-secondary py-2 text-sm">
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Use the padlock
          </button>
        )}
      </div>

      <p className="text-xs text-slate-600 dark:text-slate-400">
        Your image stays in your browser. Nothing is uploaded.
      </p>
      <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all">Demo key: {hex(key)}</p>
      {error && (
        <p role="alert" className="text-sm text-[var(--danger)]">
          {error}
        </p>
      )}
    </section>
  );
};
