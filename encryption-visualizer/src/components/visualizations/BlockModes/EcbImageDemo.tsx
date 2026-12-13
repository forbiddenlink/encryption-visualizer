import React, { useCallback, useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ImageUp, KeyRound, RotateCcw } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { encryptRgbaPixels, generateAesKey } from '@/lib/crypto/ecb-image';
import { fitWithin, makePadlockImage, type RgbaImage } from './ecbImageSample';

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Decode an uploaded file and downscale it to at most 160px on the long side. */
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
}

const Panel: React.FC<PanelProps> = ({ label, note, image, fade }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionId = React.useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !image) return;
    canvas.width = image.width;
    canvas.height = image.height;
    ctx.putImageData(new ImageData(new Uint8ClampedArray(image.data), image.width, image.height), 0, 0);
  }, [image]);

  return (
    <m.figure
      aria-labelledby={captionId}
      className="min-w-0 text-center"
      initial={fade ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: fade ? 0.3 : 0 }}
    >
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`${label} image`}
        width={image?.width ?? 128}
        height={image?.height ?? 128}
        style={{ imageRendering: 'pixelated' }}
        className="mx-auto block w-full max-w-[240px] h-auto rounded-lg border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-slate-800"
      />
      <figcaption id={captionId} className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
        {label}
        <span className="block text-xs font-normal text-slate-600 dark:text-slate-400">{note}</span>
      </figcaption>
    </m.figure>
  );
};

export const EcbImageDemo: React.FC = () => {
  const reducedMotion = useReducedMotion();
  const [source, setSource] = useState<RgbaImage>(() => makePadlockImage());
  const [isCustom, setIsCustom] = useState(false);
  const [key, setKey] = useState<Uint8Array>(() => generateAesKey());
  const [iv, setIv] = useState<Uint8Array>(() => generateAesKey());
  const [ecb, setEcb] = useState<RgbaImage | null>(null);
  const [cbc, setCbc] = useState<RgbaImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const { width, height, data } = source;
    Promise.all([
      encryptRgbaPixels(data, 'ecb', key, iv),
      encryptRgbaPixels(data, 'cbc', key, iv),
    ])
      .then(([e, c]) => {
        if (cancelled) return;
        setEcb({ width, height, data: e });
        setCbc({ width, height, data: c });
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

  return (
    <section
      aria-labelledby="ecb-image-demo-heading"
      className="border border-slate-200 dark:border-white/10 rounded-xl p-4 sm:p-6 space-y-4"
    >
      <div>
        <h3 id="ecb-image-demo-heading" className="text-lg font-bold text-slate-900 dark:text-white">
          See the leak on an image
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          The same image, encrypted with the same AES-128 key in two modes. Compare the outlines.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Panel label="Original" note="Plain pixels" image={source} fade={false} />
        <Panel label="ECB" note="Each block on its own" image={ecb} fade={!reducedMotion} />
        <Panel label="CBC" note="Blocks chained" image={cbc} fade={!reducedMotion} />
      </div>

      <p className="text-sm text-slate-700 dark:text-slate-300">
        ECB encrypts every 16-byte block on its own, so the same input block always gives the same output block.
        That is why the outline survives. CBC mixes each block with the one before it, so repeats disappear.
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={newKey} className="btn-secondary py-2 text-sm">
          <KeyRound className="w-4 h-4" aria-hidden="true" />
          New key
        </button>
        <label className="btn-secondary py-2 text-sm cursor-pointer focus-within:ring-2 focus-within:ring-blue-500">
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
      <p className="text-xs text-slate-600 dark:text-slate-400 font-mono break-all">
        Demo key: {hex(key)}
      </p>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
    </section>
  );
};
