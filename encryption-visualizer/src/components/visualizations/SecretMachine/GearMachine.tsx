import { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { crank, DIAL_TEETH, type CrankStep } from '@/lib/crypto/secret-machine';
import {
  dialAngle, DIAL_STEP, gearAngle, gearPath, layout, lifted, MODULE, pitchRadius, polar,
} from './gearGeometry';

export interface CrankRun {
  id: number;
  cranks: number;
}

interface GearMachineProps {
  gearTeeth: number;
  run: CrankRun | null;
  onFinish: (reading: number) => void;
}

const DIAL_RADIUS = pitchRadius(DIAL_TEETH);
const NUMBERS = Array.from({ length: DIAL_TEETH }, (_, n) => n);
/** The first cranks are slow enough to follow. Later ones only need to be seen passing. */
const durationOf = (index: number) => (index < 2 ? 1900 : index < 4 ? 900 : 320);
/** Pixels per drawing unit on wide screens, so the dial keeps its size when the gear changes. */
const DISPLAY_SCALE = 1.5;
const RESET_SHARE = 0.25;
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

function describe({ turns, teethMoved, wraps, reading }: CrankStep, gearTeeth: number): string {
  const moved = `The dial read ${turns}, so the ${gearTeeth}-tooth gear made ${plural(turns, 'turn')} and pushed the dial ${teethMoved} teeth.`;
  return wraps === 0
    ? `${moved} It stops on ${reading}.`
    : `${moved} That is ${plural(wraps, 'full lap')} and then ${reading}.`;
}

export const GearMachine = ({ gearTeeth, run, onFinish }: GearMachineProps) => {
  const reducedMotion = useReducedMotion();
  const [trail, setTrail] = useState<CrankStep[]>([]);
  const [skipId, setSkipId] = useState<number | null>(null);
  const dialRef = useRef<SVGGElement>(null);
  const gearRef = useRef<SVGGElement>(null);
  const labelRef = useRef<SVGTextElement>(null);
  const readoutRef = useRef<SVGTextElement>(null);
  const finishRef = useRef(onFinish);

  const { dial, gear, width, height } = useMemo(() => layout(gearTeeth), [gearTeeth]);
  const dialPath = useMemo(() => gearPath(DIAL_TEETH), []);
  const wheelPath = useMemo(() => gearPath(gearTeeth), [gearTeeth]);
  const instant = reducedMotion || skipId === run?.id;

  useEffect(() => {
    finishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const draw = (dialTeeth: number, meshedTeeth: number, lift: number) => {
      const [lx, ly] = lifted(lift);
      dialRef.current?.setAttribute('transform', `translate(${dial[0]} ${dial[1]}) rotate(${dialAngle(dialTeeth)})`);
      gearRef.current?.setAttribute('transform', `translate(${gear[0] + lx} ${gear[1] + ly}) rotate(${gearAngle(meshedTeeth, gearTeeth)})`);
      labelRef.current?.setAttribute('transform', `translate(${lx} ${ly})`);
      if (readoutRef.current) readoutRef.current.textContent = String(Math.round(dialTeeth) % DIAL_TEETH);
    };

    if (!run) {
      draw(1, 0, 1);
      return;
    }

    const steps: CrankStep[] = [];
    for (let i = 0, reading = 1; i < run.cranks; i++) {
      const step = crank(reading, gearTeeth);
      steps.push(step);
      reading = step.reading;
    }
    const last = steps[steps.length - 1];
    let frame = 0;

    if (instant) {
      frame = requestAnimationFrame(() => {
        draw(last.teethMoved, last.teethMoved, 0);
        setTrail(steps);
        finishRef.current(last.reading);
      });
      return () => cancelAnimationFrame(frame);
    }

    let index = 0;
    let started: number | null = null;
    const tick = (now: number) => {
      if (started === null) {
        started = now;
        setTrail(steps.slice(0, index));
      }
      const step = steps[index];
      const progress = Math.min((now - started) / durationOf(index), 1);
      if (progress < RESET_SHARE) {
        const t = progress / RESET_SHARE;
        draw(step.turns * (1 - ease(t)), 0, Math.sin(t * Math.PI));
      } else {
        const moved = step.teethMoved * ease((progress - RESET_SHARE) / (1 - RESET_SHARE));
        draw(moved, moved, 0);
      }
      if (progress === 1) {
        index++;
        started = null;
        if (index === steps.length) {
          setTrail(steps);
          finishRef.current(last.reading);
          return;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [run, gearTeeth, dial, gear, instant]);

  const latest = trail[trail.length - 1];
  const running = run !== null && trail.length < run.cranks;
  const holes = gearTeeth >= 13 ? 5 : 0;
  const gearRadius = pitchRadius(gearTeeth);

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ maxWidth: width * DISPLAY_SCALE }}
        className="mx-auto block w-full"
        role="img"
        aria-label={`A ${DIAL_TEETH}-tooth dial driven by a ${gearTeeth}-tooth gear. ${latest && !running ? `The dial reads ${latest.reading}.` : ''}`}
      >
        <g ref={dialRef} transform={`translate(${dial[0]} ${dial[1]})`}>
          <path d={dialPath} fill="color-mix(in oklab, var(--series-sig) 38%, var(--surface))" stroke="var(--ink)" strokeWidth="1.1" strokeLinejoin="round" />
          <circle r={DIAL_RADIUS - 1.9 * MODULE} fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.8" />
          <circle r={DIAL_RADIUS - 4.6 * MODULE} fill="none" stroke="var(--line)" />
          {NUMBERS.map((n) => {
            const [x, y] = polar(DIAL_RADIUS - 3.2 * MODULE, -90 - n * DIAL_STEP);
            return (
              <text key={n} transform={`translate(${x} ${y}) rotate(${-n * DIAL_STEP})`} textAnchor="middle" dominantBaseline="central" fontSize="10.5" fontWeight="600" fill="var(--ink)">
                {n}
              </text>
            );
          })}
        </g>
        <text ref={readoutRef} x={dial[0]} y={dial[1]} textAnchor="middle" dominantBaseline="central" fontSize="52" fill="var(--ink)" style={{ fontFamily: 'var(--font-display)' }}>1</text>
        <path d={`M${dial[0]} ${dial[1] - DIAL_RADIUS - 1.2 * MODULE}l-6 -13h12z`} fill="var(--accent)" />

        <g ref={gearRef} transform={`translate(${gear[0]} ${gear[1]})`}>
          <path d={wheelPath} fill="color-mix(in oklab, var(--series-dh) 38%, var(--surface))" stroke="var(--ink)" strokeWidth="1.1" strokeLinejoin="round" />
          {Array.from({ length: holes }, (_, i) => {
            const [x, y] = polar(gearRadius * 0.62, i * 72 - 54);
            return <circle key={i} cx={x} cy={y} r={gearRadius * 0.17} fill="var(--canvas)" stroke="var(--ink)" strokeWidth="0.8" />;
          })}
          <circle cx={0} cy={-(gearRadius - 1.9 * MODULE)} r="2.4" fill="var(--accent)" />
        </g>
        <text ref={labelRef} x={gear[0]} y={gear[1]} textAnchor="middle" dominantBaseline="central" fontSize={gearTeeth < 9 ? 14 : 22} fill="var(--ink)" style={{ fontFamily: 'var(--font-display)' }}>{gearTeeth}</text>
      </svg>

      <figcaption className="mx-auto mt-3 max-w-[34rem] text-center text-sm text-[var(--muted)]">
        <p className="min-h-[4.5em] sm:min-h-[3em]">{latest ? describe(latest, gearTeeth) : ''}</p>
        {trail.length > 0 && (
          <ol className="mt-2 flex flex-wrap justify-center gap-x-2 gap-y-1 font-mono text-xs" aria-label="Dial reading after each crank">
            {trail.map((step, i) => (
              <li key={i} className={i === trail.length - 1 ? 'font-semibold text-[var(--ink)]' : undefined}>{step.reading}</li>
            ))}
          </ol>
        )}
        {running && !instant && (
          <div className="mt-3 flex justify-center">
            <button type="button" className="btn-secondary" onClick={() => setSkipId(run.id)}>Skip to the end</button>
          </div>
        )}
      </figcaption>
    </figure>
  );
};
