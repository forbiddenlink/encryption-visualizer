import { Link } from 'react-router-dom';
import { m } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle, Circle, XCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { PQVerdict } from '@/lib/types/post-quantum';
import { bitsAt, pqAlgorithms, pqReplacements, pqSteps, verdictAt } from '@/lib/crypto/post-quantum';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface TriageBoardProps {
  currentStep: number;
}

const MAX_BITS = 256;

const verdictStyle: Record<PQVerdict, { label: string; Icon: LucideIcon; badge: string; fill: string }> = {
  untested: {
    label: 'Not attacked yet',
    Icon: Circle,
    badge: 'text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600',
    fill: 'bg-slate-400 dark:bg-slate-500',
  },
  broken: {
    label: 'Broken',
    Icon: XCircle,
    badge: 'text-red-700 dark:text-red-300 border-red-400 dark:border-red-500/60',
    fill: 'bg-red-500 dark:bg-red-400',
  },
  weakened: {
    label: 'Weakened',
    Icon: AlertTriangle,
    badge: 'text-amber-700 dark:text-amber-300 border-amber-400 dark:border-amber-500/60',
    fill: 'bg-amber-500 dark:bg-amber-400',
  },
  holds: {
    label: 'Holds',
    Icon: CheckCircle,
    badge: 'text-emerald-700 dark:text-emerald-300 border-emerald-400 dark:border-emerald-500/60',
    fill: 'bg-emerald-500 dark:bg-emerald-400',
  },
};

export const TriageBoard = ({ currentStep }: TriageBoardProps) => {
  const reduceMotion = useReducedMotion();
  const index = Math.min(Math.max(currentStep, 0), pqSteps.length - 1);
  const step = pqSteps[index];

  return (
    <section className="glass-card p-4 sm:p-6 space-y-5" aria-label="Algorithm triage board">
      <div aria-live="polite" className="space-y-1">
        <p className="eyebrow">
          Step {step.stepNumber} of {pqSteps.length}
        </p>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">{step.title}</h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{step.description}</p>
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {pqAlgorithms.map((algorithm) => {
          const verdict = verdictAt(algorithm, index);
          const bits = bitsAt(algorithm, index);
          const style = verdictStyle[verdict];
          const attacked = verdict !== 'untested';
          const attackName = algorithm.attack === 'shor' ? "Shor's algorithm" : "Grover's algorithm";
          return (
            <li key={algorithm.id} className="min-w-0">
              <m.article
                initial={false}
                animate={reduceMotion || !attacked ? { opacity: 1, y: 0 } : { opacity: [0.6, 1], y: [6, 0] }}
                transition={{ duration: reduceMotion ? 0 : 0.35 }}
                key={`${algorithm.id}-${verdict}`}
                className="h-full border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-3 bg-white/40 dark:bg-white/5"
                data-verdict={verdict}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{algorithm.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{algorithm.parameters}</p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold border rounded-full px-2 py-0.5 flex-shrink-0 ${style.badge}`}>
                    <style.Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {style.label}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline justify-between text-xs font-mono text-slate-600 dark:text-slate-300">
                    <span>security</span>
                    <span>
                      {attacked ? `${algorithm.classicalBits} → ${bits}` : algorithm.classicalBits} bits
                    </span>
                  </div>
                  <div
                    className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden"
                    role="img"
                    aria-label={`${bits} bits of security`}
                  >
                    <m.div
                      className={`h-full ${style.fill}`}
                      initial={false}
                      animate={{ width: `${(bits / MAX_BITS) * 100}%` }}
                      transition={{ duration: reduceMotion ? 0 : 0.5 }}
                    />
                  </div>
                </div>

                <div className="min-h-[3.5rem] text-xs leading-relaxed">
                  {attacked ? (
                    <>
                      <p className="text-slate-600 dark:text-slate-300">
                        <span className="font-semibold text-slate-900 dark:text-white">{attackName}. </span>
                        {algorithm.why}
                      </p>
                      <Link
                        to={algorithm.lesson}
                        className="mt-1 inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-300 underline underline-offset-2 hover:text-indigo-800 dark:hover:text-indigo-200"
                      >
                        Open the {algorithm.name} lesson
                        <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </Link>
                    </>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">
                      Step forward to see which attack applies to this algorithm.
                    </p>
                  )}
                </div>
              </m.article>
            </li>
          );
        })}
      </ul>

      {step.type === 'replacements' && (
        <div className="space-y-3 border-t border-slate-200 dark:border-slate-700 pt-4">
          <h4 className="font-bold text-slate-900 dark:text-white text-sm">Replacements</h4>
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {pqReplacements.map((item) => (
              <li key={item.role} className="border border-slate-200 dark:border-slate-700 rounded-lg p-3 space-y-1">
                <p className="eyebrow">{item.role}</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{item.use}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Replaces {item.replaces}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
