import { useState } from 'react';
import { encryptRSA, decryptRSA } from '@/lib/crypto/rsa';
import { powerTrace } from '@/lib/crypto/rsa-trace';
import type { RSAKeyPair } from '@/lib/types';

function PowerTrace({ base, exponent, modulus }: { base: number; exponent: number; modulus: number }) {
  const rows = powerTrace(base, exponent, modulus);
  const powers = rows.filter((row) => row.used).map((row) => row.power);
  return (
    <div className="power-trace">
      <table>
        <caption>Square to get each power, then multiply the ones that add up to {exponent}: {powers.join(' + ')}</caption>
        <thead>
          <tr><th scope="col">Power</th><th scope="col">{base}^power mod {modulus}</th><th scope="col">Needed</th><th scope="col">Product so far</th></tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.power} data-used={row.used || undefined}>
              <td>{row.power}</td><td>{row.value}</td><td>{row.used ? 'yes' : 'no'}</td><td>{row.running}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RSAEncryptDecryptPanel({ keyPair }: { keyPair: RSAKeyPair }) {
  const { publicKey, privateKey } = keyPair;
  const [message, setMessage] = useState('42');
  const [sent, setSent] = useState<{ message: number; ciphertext: number } | null>(null);
  const [decrypted, setDecrypted] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEncrypt = () => {
    const value = Number(message);
    if (!message.trim() || !Number.isInteger(value) || value < 0 || value >= publicKey.n) {
      setError(`Message must be a whole number between 0 and ${publicKey.n - 1}`);
      return;
    }
    setError(null);
    setSent({ message: value, ciphertext: encryptRSA(value, publicKey) });
    setDecrypted(null);
  };

  return (
    <section aria-labelledby="rsa-use-key" className="glass-card step-card">
      <header className="step-card-head"><h3 id="rsa-use-key">Use the key pair</h3></header>
      <form className="work-form" onSubmit={(event) => { event.preventDefault(); handleEncrypt(); }} noValidate>
        <label htmlFor="rsa-message">Enter a number to encrypt (0 to {publicKey.n - 1})</label>
        <input
          id="rsa-message"
          type="number"
          min="0"
          max={publicKey.n - 1}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={error !== null}
          aria-describedby={error ? 'rsa-message-error' : undefined}
        />
        <button type="submit" className="work-check">Encrypt</button>
      </form>
      {error && <p id="rsa-message-error" role="alert" className="text-sm text-[var(--danger)]">{error}</p>}

      {sent && (
        <>
          <p className="rsa-result" role="status">Ciphertext: {sent.message}^{publicKey.e} mod {publicKey.n} = <b>{sent.ciphertext}</b></p>
          <PowerTrace base={sent.message} exponent={publicKey.e} modulus={publicKey.n} />
          {decrypted === null ? (
            <button type="button" className="work-check w-fit" onClick={() => setDecrypted(decryptRSA(sent.ciphertext, privateKey))}>Decrypt with Private Key</button>
          ) : (
            <>
              <p className="rsa-result" role="status">Decrypted: {sent.ciphertext}^{privateKey.d} mod {privateKey.n} = <b>{decrypted}</b>, the number you started with.</p>
              <PowerTrace base={sent.ciphertext} exponent={privateKey.d} modulus={privateKey.n} />
            </>
          )}
        </>
      )}
    </section>
  );
}
