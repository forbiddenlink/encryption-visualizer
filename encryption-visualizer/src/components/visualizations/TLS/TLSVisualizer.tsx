import React, { useMemo } from 'react';
import type { TLSStep } from '@/lib/types/tls';
import { m } from 'framer-motion';
import { Lock, Unlock, Monitor, Server, ArrowRight, ArrowLeft, Shield, Key, FileCheck } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { TLSMessageFlow } from './TLSMessageFlow';

interface TLSVisualizerProps {
  steps: TLSStep[];
  currentStep: number;
}

const algorithmLinks: Record<string, { label: string; path: string }> = {
  'Diffie-Hellman': { label: 'DH Key Exchange', path: '/diffie-hellman' },
  'AES-128-GCM': { label: 'AES Encryption', path: '/aes' },
  'AES-GCM': { label: 'AES Encryption', path: '/aes' },
  'ECDSA-SHA256': { label: 'Digital Signatures', path: '/signatures' },
  'RSA/ECDSA': { label: 'Digital Signatures', path: '/signatures' },
  'Toy stand-in for HKDF-SHA256': { label: 'SHA-256 Hashing', path: '/sha256' },
  'Toy stand-in for HMAC-SHA256': { label: 'SHA-256 Hashing', path: '/sha256' },
};

function getStepIcon(type: TLSStep['type']) {
  switch (type) {
    case 'client-hello':
    case 'server-hello':
      return <Monitor className="w-5 h-5 text-white" />;
    case 'key-share':
    case 'derive-keys':
      return <Key className="w-5 h-5 text-white" />;
    case 'certificate':
    case 'verify':
      return <FileCheck className="w-5 h-5 text-white" />;
    case 'finished':
      return <Shield className="w-5 h-5 text-white" />;
    case 'application-data':
      return <Lock className="w-5 h-5 text-white" />;
    default:
      return <Monitor className="w-5 h-5 text-white" />;
  }
}

function getStepGradient(type: TLSStep['type']): string {
  switch (type) {
    case 'client-hello':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'server-hello':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'key-share':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'derive-keys':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'certificate':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'verify':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'finished':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    case 'application-data':
      return 'from-[var(--action)] to-[var(--action-hover)]';
    default:
      return 'from-gray-600 to-gray-400';
  }
}



export const TLSVisualizer: React.FC<TLSVisualizerProps> = ({ steps, currentStep }) => {
  const prefersReducedMotion = useReducedMotion();

  const transition = useMemo(
    () =>
      prefersReducedMotion
        ? { duration: 0 }
        : { type: 'spring' as const, stiffness: 400, damping: 40 },
    [prefersReducedMotion]
  );

  const itemTransition = useMemo(
    () => (prefersReducedMotion ? { duration: 0 } : { duration: 0.3 }),
    [prefersReducedMotion]
  );

  if (steps.length === 0) {
    return (
      <div className="glass-card p-8 text-center">
        <div className="inline-block p-4 border border-[var(--line)] bg-[var(--canvas)] rounded-2xl mb-4">
          <Shield className="w-12 h-12 text-[var(--accent)]" aria-hidden="true" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Ready for TLS Handshake</h3>
        <p className="text-slate-600 dark:text-slate-400">
          Click "Start Handshake" above to simulate a TLS 1.3 connection
        </p>
      </div>
    );
  }

  const step = steps[currentStep];
  const isEncrypted = step.dataExchanged?.encrypted ?? (step.stepNumber >= 4);
  const gradient = getStepGradient(step.type);

  // Find algorithm used at this step
  const algorithmUsed = step.values?.['Algorithm'] as string | undefined;
  const encryptionAlgorithm = step.values?.['Encryption'] as string | undefined;
  const signatureAlgorithm = step.values?.['Signature Algorithm'] as string | undefined;
  const activeAlgorithm = algorithmUsed || encryptionAlgorithm || signatureAlgorithm;
  const algorithmInfo = activeAlgorithm ? algorithmLinks[activeAlgorithm] : null;

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <m.div
        key={currentStep}
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20, filter: 'blur(4px)' }}
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={transition}
        className="glass-card p-6 space-y-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-4 bg-gradient-to-br ${gradient} rounded-2xl shadow-lg`}>
              {getStepIcon(step.type)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{step.title}</h3>
                <span
                  className={`text-xs font-bold uppercase px-2 py-1 rounded-full ${
                    step.actor === 'client'
                      ? 'bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 text-[var(--ink)]'
                      : step.actor === 'server'
                      ? 'bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 text-[var(--ink)]'
                      : 'bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/15 text-[var(--ink)]'
                  }`}
                >
                  {step.actor}
                </span>
                {isEncrypted ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-[var(--ink)] bg-[var(--accent)]/10 dark:bg-[var(--accent)]/15 px-2 py-1 rounded-full">
                    <Lock className="w-3 h-3" />
                    Encrypted
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-[var(--ink)] bg-[var(--accent)]/10 dark:bg-[var(--accent)]/15 px-2 py-1 rounded-full">
                    <Unlock className="w-3 h-3" />
                    Plaintext
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-semibold mt-1">
                Step {step.stepNumber + 1} of {steps.length}
              </p>
            </div>
          </div>
        </div>

        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{step.description}</p>

        {/* Algorithm link */}
        {algorithmInfo && (
          <div className="bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/10 border border-[var(--accent)]/40 dark:border-[var(--accent)]/30 p-3 rounded-xl">
            <div className="flex items-center gap-2">
              <Key className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-xs font-semibold text-[var(--accent)] uppercase">Algorithm Used</span>
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-sm font-mono font-bold text-[var(--accent)]">{activeAlgorithm}</span>
              <a
                href={algorithmInfo.path}
                className="text-xs text-[var(--accent)] underline hover:text-[var(--accent)] transition-colors"
              >
                Learn about {algorithmInfo.label} &rarr;
              </a>
            </div>
          </div>
        )}

        {/* Cipher suite display */}
        {step.cipherSuite && (
          <div className="bg-slate-50 dark:bg-cyber-dark border border-slate-200 dark:border-white/5 p-3 rounded-xl">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-semibold mb-1">CIPHER SUITE</div>
            <div className="text-sm font-mono text-slate-800 dark:text-slate-200">{step.cipherSuite}</div>
          </div>
        )}
      </m.div>

      {/* Client / Server Two-Column View */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Client Column */}
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -20 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
          transition={itemTransition}
          className={`glass-card p-6 border-2 ${step.actor === 'client' || step.actor === 'both' ? 'border-[var(--accent)]/50' : 'border-transparent'}`}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[var(--action)] flex items-center justify-center">
              <Monitor className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Client</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Browser / Application</p>
            </div>
          </div>

          <div className="space-y-3">
            {step.actor === 'client' || step.actor === 'both' ? (
              <>
                {step.values &&
                  Object.entries(step.values)
                    .filter(([key]) => {
                      if (step.actor === 'client') return true;
                      // For 'both', show client-relevant values
                      return key.toLowerCase().includes('client') || key === 'Shared Secret' || key === 'Algorithm' || key === 'Transcript verified' || key === 'Forward Secrecy' || key === 'Encryption' || key === 'Record Nonce';
                    })
                    .map(([key, value]) => (
                      <div
                        key={key}
                        className="bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/10 border border-[var(--accent)]/40 dark:border-[var(--accent)]/30 p-3 rounded-xl"
                      >
                        <div className="text-xs font-semibold text-[var(--accent)] uppercase mb-1">{key}</div>
                        <div className="text-sm font-mono font-bold text-[var(--accent)] break-all">{String(value)}</div>
                      </div>
                    ))}
              </>
            ) : (
              <div className="text-sm text-slate-400 dark:text-slate-500 italic py-4 text-center">
                Waiting...
              </div>
            )}
          </div>
        </m.div>

        {/* Server Column */}
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: 20 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
          transition={itemTransition}
          className={`glass-card p-6 border-2 ${step.actor === 'server' || step.actor === 'both' ? 'border-[var(--accent)]/50' : 'border-transparent'}`}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[var(--action)] flex items-center justify-center">
              <Server className="w-5 h-5 text-white" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white">Server</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">Web Server</p>
            </div>
          </div>

          <div className="space-y-3">
            {step.actor === 'server' || step.actor === 'both' ? (
              <>
                {step.values &&
                  Object.entries(step.values)
                    .filter(([key]) => {
                      if (step.actor === 'server') return true;
                      // For 'both', show server-relevant values
                      return key.toLowerCase().includes('server') || key === 'Shared Secret' || key === 'Algorithm' || key === 'Master Secret' || key === 'Transcript verified' || key === 'Forward Secrecy' || key === 'Encryption' || key === 'Record Nonce';
                    })
                    .map(([key, value]) => (
                      <div
                        key={key}
                        className="bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/10 border border-[var(--accent)]/40 dark:border-[var(--accent)]/30 p-3 rounded-xl"
                      >
                        <div className="text-xs font-semibold text-[var(--accent)] uppercase mb-1">{key}</div>
                        <div className="text-sm font-mono font-bold text-[var(--accent)] break-all">{String(value)}</div>
                      </div>
                    ))}
              </>
            ) : (
              <div className="text-sm text-slate-400 dark:text-slate-500 italic py-4 text-center">
                Waiting...
              </div>
            )}
          </div>
        </m.div>
      </div>

      {/* Data Exchange Indicator */}
      {step.dataExchanged && (
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          transition={itemTransition}
          className={`glass-card p-4 border-2 ${
            step.dataExchanged.encrypted
              ? 'border-[var(--accent)]/30 bg-gradient-to-r from-[var(--accent)]/15 to-transparent'
              : 'border-[var(--accent)]/30 bg-gradient-to-r from-[var(--accent)]/15 to-transparent'
          }`}
        >
          <div className="flex items-center gap-4">
            <div className={`p-2 rounded-xl ${step.dataExchanged.encrypted ? 'bg-[var(--accent)]/10 dark:bg-[var(--accent)]/15' : 'bg-[var(--accent)]/10 dark:bg-[var(--accent)]/15'}`}>
              {step.dataExchanged.encrypted ? (
                <Lock className="w-5 h-5 text-[var(--accent)]" />
              ) : (
                <Unlock className="w-5 h-5 text-[var(--accent)]" />
              )}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Data Flow</span>
                {step.dataExchanged.direction === 'client-to-server' ? (
                  <ArrowRight className="w-4 h-4 text-[var(--accent)]" />
                ) : (
                  <ArrowLeft className="w-4 h-4 text-[var(--accent)]" />
                )}
              </div>
              <p className={`text-sm font-mono ${
                step.dataExchanged.encrypted
                  ? 'text-[var(--accent)]'
                  : 'text-[var(--accent)]'
              }`}>
                {step.dataExchanged.content}
              </p>
            </div>
            <span className={`text-xs font-bold px-2 py-1 rounded-full ${
              step.dataExchanged.encrypted
                ? 'bg-[var(--accent)]/10 dark:bg-[var(--accent)]/15 text-[var(--ink)]'
                : 'bg-[var(--accent)]/10 dark:bg-[var(--accent)]/15 text-[var(--ink)]'
            }`}>
              {step.dataExchanged.encrypted ? 'ENCRYPTED' : 'PLAINTEXT'}
            </span>
          </div>
        </m.div>
      )}

      {/* Handshake Complete */}
      {step.type === 'application-data' && (
        <m.div
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
          animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
          transition={itemTransition}
          className="glass-card p-6 border-2 border-[var(--accent)]/50 bg-gradient-to-br from-[var(--action)] to-[var(--action-hover)] dark:from-[var(--accent)]/10 dark:to-[var(--accent)]/10"
        >
          <div className="flex items-center justify-center gap-4 mb-4">
            <Shield className="w-8 h-8 text-[var(--accent)]" />
            <h4 className="text-xl font-bold text-slate-900 dark:text-white">TLS Handshake Complete</h4>
          </div>

          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--action)] flex items-center justify-center mx-auto mb-2">
                <Monitor className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Client</p>
            </div>

            <div className="flex-1 max-w-xs">
              <div className="h-1 bg-gradient-to-r from-[var(--action)] via-[var(--action)] to-[var(--action-hover)] rounded-full" />
              <div className="text-center mt-3">
                <div className="flex items-center justify-center gap-2">
                  <Lock className="w-5 h-5 text-[var(--accent)]" />
                  <span className="text-lg font-bold text-[var(--accent)]">AES-128-GCM</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">All traffic encrypted with forward secrecy</p>
              </div>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-[var(--action)] flex items-center justify-center mx-auto mb-2">
                <Server className="w-6 h-6 text-white" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Server</p>
            </div>
          </div>
        </m.div>
      )}

      {/* Message Sequence Diagram */}
      <TLSMessageFlow steps={steps} currentStep={currentStep} />
    </div>
  );
};
