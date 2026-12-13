import React, { useState } from 'react';
import { demonstrateSHA256Avalanche, MAX_SHA256_TRACE_BYTES } from '@/lib/crypto/sha256';
import { Zap, AlertTriangle } from 'lucide-react';
import { m } from 'framer-motion';

export const AvalancheEffectDemo: React.FC = () => {
  const [input, setInput] = useState('Hello');
  const [results, setResults] = useState<ReturnType<typeof demonstrateSHA256Avalanche>>([]);

  const error = new TextEncoder().encode(input).length > MAX_SHA256_TRACE_BYTES
    ? `Use at most ${MAX_SHA256_TRACE_BYTES} UTF-8 bytes.`
    : '';

  const handleDemonstrate = () => {
    if (error) return;
    const avalancheResults = demonstrateSHA256Avalanche(input);
    setResults(avalancheResults);
  };

  return (
    <div className="glass-card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
          <div className="p-2 bg-[var(--action)] rounded-xl">
            <Zap className="w-5 h-5 text-white" />
          </div>
          Avalanche Effect
        </h3>
      </div>

      <div className="bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/10 border border-[var(--accent)]/40 dark:border-[var(--accent)]/30 rounded-xl p-4">
        <div className="flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 text-[var(--accent)] mt-0.5 flex-shrink-0" />
          <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-[var(--accent)]">The Avalanche Effect:</span> Even the tiniest change to the input (like adding a space or changing capitalization) should cause about half of the output bits to flip. This makes hashes unpredictable and secure!
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="min-w-0 flex-1 px-4 py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all"
          aria-invalid={Boolean(error)}
          aria-describedby="avalanche-input-error"
          aria-label="Avalanche message" placeholder="Enter text to test..."
        />
        <button
          onClick={handleDemonstrate}
          className="px-6 py-3 bg-gradient-to-br from-[var(--action)] to-[var(--action-hover)] hover:from-[var(--action)] hover:to-[var(--action-hover)] text-white rounded-lg font-semibold flex items-center gap-2 transition-all duration-150 active:scale-95 shadow-md shadow-[var(--accent)]/20"
        >
          <Zap className="w-4 h-4" />
          Demonstrate
        </button>
      </div>

      <p id="avalanche-input-error" role="alert" className="text-sm text-[var(--danger)]">{error}</p>

      {results.length > 0 && (
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {results.map((result, idx) => (
            <m.div
              key={result.input}
              initial={{ opacity: 0, scale: 0.9, x: -20, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, x: 0, filter: "blur(0px)" }}
              transition={{ type: "spring", stiffness: 350, damping: 20, delay: idx * 0.08 }}
              className={`p-4 rounded-xl shadow-sm ${idx === 0 ? 'bg-[var(--accent)]/10 border-2 border-[var(--accent)]/40 dark:border-[var(--accent)]/30' : 'bg-slate-100 dark:bg-cyber-surface border border-slate-200 dark:border-white/5'}`}
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">
                    {idx === 0 ? 'ORIGINAL INPUT:' : `VARIATION ${idx}:`}
                  </div>
                  <div className="text-sm font-mono text-slate-900 dark:text-white mb-2 break-all">"{result.input}"</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">SHA-256 HASH:</div>
                  <div className="text-base font-mono text-[var(--accent)] break-all">{result.hash}</div>
                </div>
                {idx > 0 && (
                  <div className="text-right">
                    <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Bits Changed:</div>
                    <div className="text-2xl font-bold text-[var(--accent)]">{result.bitsChanged}</div>
                  </div>
                )}
              </div>
            </m.div>
          ))}

          <div className="bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/10 border border-[var(--accent)]/40 dark:border-[var(--accent)]/30 rounded-xl p-4 text-center">
            <div className="text-sm text-slate-700 dark:text-slate-300">
              Average bits changed: <span className="font-bold text-[var(--accent)] dark:text-cyber-cyan">
                {Math.round(results.slice(1).reduce((sum, r) => sum + r.bitsChanged, 0) / Math.max(results.length - 1, 1))}
              </span> out of {results[0].hash.length * 4} total bits
              ({Math.round((results.slice(1).reduce((sum, r) => sum + r.bitsChanged, 0) / Math.max(results.length - 1, 1) / (results[0].hash.length * 4)) * 100)}% change)
            </div>
          </div>
        </m.div>
      )}
    </div>
  );
};
