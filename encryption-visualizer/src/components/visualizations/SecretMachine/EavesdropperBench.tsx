import { useEffect, useRef, useState } from 'react';
import { crackByCranking, DIAL_TEETH, sharedNumber, STARTER_TEETH, wordFor, timesText } from '@/lib/crypto/secret-machine';
import { SWEEP_DIALS, sweepDial, yearsExponent } from '@/lib/crypto/dial-sweep';
import { GearMachine, type CrankRun } from './GearMachine';

const formatTime = (milliseconds: number) =>
  milliseconds < 1 ? 'under 1 ms' : milliseconds < 1000 ? `${Math.round(milliseconds)} ms` : `${(milliseconds / 1000).toFixed(1)} s`;

const IMAGINED_DIGITS = 40;

const BiggerDials = () => {
  const [times, setTimes] = useState<number[]>([]);
  const [running, setRunning] = useState(false);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  const measure = async () => {
    const current = new AbortController();
    controller.current = current;
    setRunning(true);
    setTimes([]);
    try {
      for (const teeth of SWEEP_DIALS) {
        const { milliseconds } = await sweepDial(teeth, current.signal);
        setTimes((previous) => [...previous, milliseconds]);
      }
      setRunning(false);
    } catch (error) {
      if (!current.signal.aborted) throw error;
    }
  };

  const slowest = times[SWEEP_DIALS.length - 1];
  const exponent = slowest ? yearsExponent(IMAGINED_DIGITS, (SWEEP_DIALS[SWEEP_DIALS.length - 1] * 1000) / slowest) : null;

  return (
    <div className="max-w-[40rem] space-y-4">
      <p className="text-lg">The fix is a bigger dial. Time how long your device takes to try every crank.</p>
      <button type="button" className="btn-secondary" onClick={measure} disabled={running}>{running ? 'Cranking' : 'Try every crank'}</button>
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] text-[var(--muted)]">
            <th scope="col" className="py-2 font-medium">Teeth on the dial</th>
            <th scope="col" className="py-2 text-right font-medium">Time on your device</th>
          </tr>
        </thead>
        <tbody>
          {SWEEP_DIALS.map((teeth, i) => (
            <tr key={teeth} className="border-b border-[var(--line)]">
              <td className="py-3 tabular-nums">{teeth.toLocaleString('en-US')}</td>
              <td className="py-3 text-right tabular-nums">{times[i] === undefined ? '' : formatTime(times[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p role="status">
        {exponent !== null && (
          <>
            At that speed, a dial with {IMAGINED_DIGITS} digits would take about <span aria-hidden="true">10<sup>{exponent}</sup></span><span className="sr-only">10 to the power of {exponent}</span> years. Attackers know faster methods than cranking, so real exchanges of this kind use dials with 617 digits or more.
          </>
        )}
      </p>
    </div>
  );
};

/** Everything here uses only what crossed the open channel. */
export const EavesdropperBench = ({ first, second }: { first: number; second: number }) => {
  const [run, setRun] = useState<CrankRun | null>(null);
  const [done, setDone] = useState(false);
  const cracked = crackByCranking(first);

  if (cracked === null) return null;

  return (
    <section className="space-y-8 border-t border-[var(--line)] pt-10" aria-labelledby="eavesdropper-title">
      <h2 id="eavesdropper-title" className="section-title">Now break in</h2>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <GearMachine gearTeeth={STARTER_TEETH} run={run} onFinish={() => setDone(true)} />
        <div className="space-y-6 lg:pt-6">
          <p className="text-lg">
            You were listening. You saw a {DIAL_TEETH}-tooth dial, an {STARTER_TEETH}-tooth gear, and the numbers {first} and {second}. You did not see a single crank count.
          </p>
          {run === null && <button type="button" className="btn-primary" onClick={() => setRun({ id: 1, cranks: cracked })}>Crank until it reads {first}</button>}
          {done && (
            <p role="status">
              It took {cracked} {cracked === 1 ? 'crank' : 'cranks'}, so that was the secret. Fit the {second}-tooth gear, crank it {timesText(cracked)}, and you have their word: <strong>{wordFor(sharedNumber(second, cracked))}</strong>.
            </p>
          )}
        </div>
      </div>
      {done && <BiggerDials />}
    </section>
  );
};
