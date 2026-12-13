import React, { useState } from 'react';
import { validateAESInput } from '@/lib/crypto/aes';
import { Key, FileText, Play, Sparkles } from 'lucide-react';

interface AESInputPanelProps {
  onEncrypt: (plaintext: string, key: string) => void;
}

export const AESInputPanel: React.FC<AESInputPanelProps> = ({ onEncrypt }) => {
  const [plaintext, setPlaintext] = useState('Hello AES!');
  const [key, setKey] = useState('SecretKey123456!');

  const inputError = validateAESInput(plaintext) ?? validateAESInput(key);

  const handleEncrypt = () => {
    if (!inputError && plaintext.trim() && key.trim()) {
      onEncrypt(plaintext, key);
    }
  };

  const handleExample = () => {
    setPlaintext('Hello AES!');
    setKey('SecretKey123456!');
  };

  return (
    <div className="glass-card p-4 sm:p-6 md:p-8 space-y-4 sm:space-y-6 w-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2 sm:gap-3">
          <div className="p-1.5 sm:p-2 bg-[var(--action)] rounded-lg sm:rounded-xl">
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
          AES Encryption Input
        </h2>
        <button
          onClick={handleExample}
          className="btn-secondary text-xs sm:text-sm self-end sm:self-auto px-4 py-2"
        >
          Load Example
        </button>
      </div>

      <div className="space-y-4">
        {/* Plaintext Input */}
        <div className="space-y-2">
          <label htmlFor="aes-plaintext" className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
            <FileText className="w-3 h-3 sm:w-4 sm:h-4 text-[var(--accent)] dark:text-cyber-cyan" />
            Plaintext (max 16 Latin-1 bytes)
          </label>
          <input
            id="aes-plaintext"
            type="text"
            value={plaintext}
            onChange={(e) => setPlaintext(e.target.value)}
            className="w-full px-3 py-2 sm:px-4 sm:py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all font-mono"
            placeholder="Enter plaintext..."
          />
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
            Length: {plaintext.length}/16 {plaintext.length < 16 && '(will be padded)'}
          </div>
        </div>

        {/* Key Input */}
        <div className="space-y-2">
          <label htmlFor="aes-key" className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
            <Key className="w-3 h-3 sm:w-4 sm:h-4 text-[var(--accent)] dark:text-cyber-cyan" />
            Encryption Key (16 Latin-1 bytes for AES-128)
          </label>
          <input
            id="aes-key"
            type="text"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="w-full px-3 py-2 sm:px-4 sm:py-3 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/20 transition-all font-mono"
            placeholder="Enter 16-character key..."
          />
          <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
            Length: {key.length}/16 {key.length < 16 && '(will be padded)'}
          </div>
        </div>

        {inputError && <p role="alert" className="text-sm text-[var(--danger)]">{inputError}</p>}

        {/* Encrypt Button */}
        <button
          onClick={handleEncrypt}
          disabled={Boolean(inputError) || !plaintext.trim() || !key.trim()}
          className="w-full btn-primary justify-center py-3 sm:py-4 text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play className="w-4 h-4 sm:w-5 sm:h-5" />
          Start Encryption Visualization
        </button>
      </div>

      {/* Info Box */}
      <div className="bg-[var(--surface-quiet)] dark:bg-[var(--accent)]/10 border border-[var(--accent)]/40 dark:border-[var(--accent)]/30 rounded-xl p-3 sm:p-4 space-y-2">
        <div className="flex items-start gap-2">
          <Sparkles className="w-3 h-3 sm:w-4 sm:h-4 text-[var(--accent)] dark:text-cyber-cyan mt-0.5 flex-shrink-0" />
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <span className="font-semibold text-[var(--accent)] dark:text-cyber-cyan">Pro Tip:</span> AES-128 uses a 128-bit (16-byte) key. Watch as your plaintext goes through 10 rounds of SubBytes, ShiftRows, MixColumns, and AddRoundKey transformations!
          </div>
        </div>
      </div>
    </div>
  );
};
