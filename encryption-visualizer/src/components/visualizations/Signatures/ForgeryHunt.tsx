import React, { useState } from 'react';
import { m } from 'framer-motion';
import { Search, Skull, ShieldCheck } from 'lucide-react';
import { findForgery, type ForgeryResult } from '@/lib/crypto/signatures';

interface ForgeryHuntProps {
  message: string;
  signature: number;
  publicKey: { n: number; e: number };
}

// The educational hash keeps 16 bits before reducing mod n.
const TOY_HASH_VALUES = 65_536;

export const ForgeryHunt: React.FC<ForgeryHuntProps> = ({ message, signature, publicKey }) => {
  const [result, setResult] = useState<ForgeryResult | null | undefined>(undefined);
  const odds = Math.min(publicKey.n, TOY_HASH_VALUES);

  const hunt = () => setResult(findForgery(message, signature, publicKey));

  return (
    <section
      aria-labelledby="forgery-hunt-heading"
      className="border-2 border-dashed border-red-300 dark:border-red-500/40 rounded-xl p-6 space-y-4"
    >
      <div>
        <h4
          id="forgery-hunt-heading"
          className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2"
        >
          <Skull className="w-5 h-5 text-red-500 dark:text-red-400" aria-hidden="true" />
          Now attack it
        </h4>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          An attacker keeps your signature and edits the message. Can the old signature still pass?
          {/\d/.test(message)
            ? ' The hunt changes the number in your message, like editing an amount.'
            : ' The hunt adds a number to the end of your message.'}
        </p>
      </div>

      <button
        type="button"
        onClick={hunt}
        className="w-full btn-secondary justify-center py-2 text-sm"
      >
        <Search className="w-4 h-4" aria-hidden="true" />
        {result === undefined ? 'Hunt for a forgery' : 'Hunt again'}
      </button>

      <div aria-live="polite">
        {result && (
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="bg-red-50 dark:bg-red-500/10 rounded-xl p-4">
              <p className="text-sm font-semibold text-red-700 dark:text-red-300">
                Forgery found after {result.attempts.toLocaleString()}{' '}
                {result.attempts === 1 ? 'try' : 'tries'}
              </p>
              <p className="font-mono text-base text-slate-900 dark:text-white mt-2 break-words">
                &ldquo;{result.forgedMessage}&rdquo;
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2">
                Your signature <span className="font-mono">{signature}</span> verifies this message
                too. You never signed it.
              </p>
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4">
                <dt className="font-semibold text-slate-900 dark:text-white">This demo</dt>
                <dd className="text-slate-600 dark:text-slate-400 mt-1">
                  16-bit hash, n = {publicKey.n.toLocaleString()}. About 1 in{' '}
                  {odds.toLocaleString()} edited messages passes.
                </dd>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-500/10 rounded-xl p-4">
                <dt className="font-semibold text-slate-900 dark:text-white flex items-center gap-1">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  Real signatures
                </dt>
                <dd className="text-slate-600 dark:text-slate-400 mt-1">
                  SHA-256 with a 2048-bit key. About 1 in 2<sup>256</sup>. A billion guesses a
                  second since the Big Bang covers less than 2<sup>89</sup>.
                </dd>
              </div>
            </dl>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              The math of signing is the same. The size of the hash and the key is what makes
              forgery hopeless.
            </p>
          </m.div>
        )}
        {result === null && (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No forgery in 200,000 tries. Try a different message.
          </p>
        )}
      </div>
    </section>
  );
};
