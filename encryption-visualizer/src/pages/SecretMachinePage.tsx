import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ROUTES } from '@/router/routes';
import { EavesdropperBench } from '@/components/visualizations/SecretMachine/EavesdropperBench';
import { GearMachine, type CrankRun } from '@/components/visualizations/SecretMachine/GearMachine';
import { randomInteger } from '@/lib/crypto/random';
import {
  DIAL_TEETH, MAX_SECRET, parseGear, publicNumber, sharedNumber, STARTER_TEETH, USABLE_SECRETS, wordFor, timesText,
} from '@/lib/crypto/secret-machine';
import { isSecretFor, recallSecret, rememberSecret } from '@/lib/secret-machine-storage';

const linkFor = (params: Record<string, number>) => {
  const query = new URLSearchParams(Object.entries(params).map(([key, value]) => [key, String(value)]));
  return `${window.location.origin}${ROUTES.SECRET_MACHINE}?${query}`;
};

const ShareLink = ({ url, label }: { url: string; label: string }) => {
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Copied');
    } catch {
      setStatus('Select the link and copy it');
    }
  };
  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium">
        {label}
        <input readOnly value={url} onFocus={(event) => event.target.select()} className="mt-2 block w-full border border-[var(--line)] bg-[var(--surface)] px-3 py-3 font-mono text-xs" />
      </label>
      <div className="flex items-center gap-3">
        <button type="button" className="btn-primary" onClick={copy}>Copy link</button>
        <span role="status" className="text-sm text-[var(--muted)]">{status}</span>
      </div>
    </div>
  );
};

const RecallForm = ({ gear, onRecall }: { gear: number; onRecall: (secret: number) => void }) => {
  const [failed, setFailed] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const secret = Number(new FormData(event.currentTarget).get('secret'));
    if (isSecretFor(secret, gear)) onRecall(secret);
    else setFailed(true);
  };
  return (
    <form onSubmit={submit} className="space-y-3">
      <label className="block text-sm font-medium">
        How many times did you crank to get {gear}?
        <input name="secret" type="number" inputMode="numeric" min={1} max={MAX_SECRET} required aria-describedby="recall-error" className="mt-2 block w-28 border border-[var(--line)] bg-[var(--surface)] px-3 py-3" />
      </label>
      <p id="recall-error" role="alert" className="text-sm text-[var(--danger)]">{failed ? `That count does not land on ${gear}.` : ''}</p>
      <button type="submit" className="btn-primary">Use this secret</button>
    </form>
  );
};

type Stage = 'choose' | 'first-crank' | 'exchange' | 'second-crank' | 'shared';

interface ExchangeProps {
  from: number | null;
  reply: number | null;
  onRestart: () => void;
}

const Exchange = ({ from, reply, onRestart }: ExchangeProps) => {
  const finishing = from !== null && reply !== null;
  const [secret, setSecret] = useState<number | null>(() => (finishing ? recallSecret(from) : null));
  const [choice, setChoice] = useState(8);
  const [stage, setStage] = useState<Stage>(finishing ? 'exchange' : 'choose');
  const [theirs, setTheirs] = useState<number | null>(finishing ? reply : from);
  const [partner, setPartner] = useState<number | null>(null);
  const [run, setRun] = useState<CrankRun | null>(null);

  const usingTheirGear = stage === 'second-crank' || stage === 'shared';
  const gearTeeth = usingTheirGear && theirs !== null ? theirs : STARTER_TEETH;
  const mine = secret === null ? null : publicNumber(secret);
  const shared = secret !== null && theirs !== null ? sharedNumber(theirs, secret) : null;

  const start = (cranks: number, next: Stage) => {
    setRun((previous) => ({ id: (previous?.id ?? 0) + 1, cranks }));
    setStage(next);
  };

  const crankSecret = () => {
    setSecret(choice);
    rememberSecret(choice);
    start(choice, 'first-crank');
  };

  const playPartner = () => {
    const partnerSecret = USABLE_SECRETS[randomInteger(0, USABLE_SECRETS.length - 1)];
    setPartner(partnerSecret);
    setTheirs(publicNumber(partnerSecret));
  };

  const finish = () => setStage((current) => (current === 'first-crank' ? 'exchange' : current === 'second-crank' ? 'shared' : current));

  return (
    <>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
        <GearMachine key={gearTeeth} gearTeeth={gearTeeth} run={run} onFinish={finish} />

        <div className="space-y-6 lg:pt-6">
          {stage === 'choose' && (
            <>
              {from !== null && <p>Someone sent you a gear with {from} teeth. Set it aside and make your own number first.</p>}
              <div>
                <label htmlFor="secret-cranks" className="block font-medium">Pick a secret number of cranks</label>
                <output htmlFor="secret-cranks" className="my-2 block text-5xl" style={{ fontFamily: 'var(--font-display)' }}>{choice}</output>
                <input
                  id="secret-cranks"
                  type="range"
                  min={0}
                  max={USABLE_SECRETS.length - 1}
                  value={USABLE_SECRETS.indexOf(choice)}
                  aria-valuetext={`${choice} cranks`}
                  onChange={(event) => setChoice(USABLE_SECRETS[Number(event.target.value)])}
                  className="h-11 w-full accent-[var(--accent)]"
                />
              </div>
              <button type="button" className="btn-primary" onClick={crankSecret}>Crank it</button>
            </>
          )}

          {stage === 'first-crank' && secret !== null && <p className="text-lg">Cranking {timesText(secret)}. Only you know that count.</p>}

          {stage === 'exchange' && secret === null && from !== null && (
            <>
              <p>Your friend's gear has {reply} teeth. This browser does not have your secret for {from}.</p>
              <RecallForm gear={from} onRecall={setSecret} />
            </>
          )}

          {stage === 'exchange' && secret !== null && theirs === null && mine !== null && (
            <>
              <p className="text-lg">Your number is <strong>{mine}</strong>. It is safe to share. Your {secret} cranks are not.</p>
              <ShareLink url={linkFor({ from: mine })} label="Send it to a friend" />
              <button type="button" className="btn-secondary" onClick={playPartner}>Let the machine play your friend</button>
            </>
          )}

          {stage === 'exchange' && secret !== null && theirs !== null && (
            <>
              <p className="text-lg">
                {partner !== null
                  ? `Your friend cranked in secret and landed on ${theirs}. Cut a gear with ${theirs} teeth.`
                  : `Your number is ${mine}. Now fit your friend's ${theirs}-tooth gear.`}
              </p>
              <button type="button" className="btn-primary" onClick={() => start(secret, 'second-crank')}>Crank their gear {timesText(secret)}</button>
            </>
          )}

          {stage === 'second-crank' && <p className="text-lg">Same secret, new gear.</p>}

          {stage === 'shared' && shared !== null && mine !== null && (
            <>
              <div role="status">
                <p className="text-5xl leading-tight" style={{ fontFamily: 'var(--font-display)' }}>{wordFor(shared)}</p>
                <p className="mt-2">
                  {partner !== null
                    ? `Your friend put your ${mine}-tooth gear on their machine, cranked their own secret ${timesText(partner)}, and stopped on ${sharedNumber(mine, partner)} too.`
                    : from !== null && reply === null
                      ? `You stopped on ${shared}. When your friend fits your ${mine}-tooth gear, they will get the same word.`
                      : `You stopped on ${shared}. Ask your friend for their word. It should match.`}
                </p>
              </div>
              {from !== null && reply === null && <ShareLink url={linkFor({ from, reply: mine })} label="Send your gear back" />}
              <button type="button" className="btn-secondary" onClick={onRestart}>Start again</button>
            </>
          )}
        </div>
      </div>

      {stage === 'shared' && mine !== null && theirs !== null && (
        <EavesdropperBench first={from ?? mine} second={from === null || reply !== null ? theirs : mine} />
      )}
    </>
  );
};

export const SecretMachinePage = () => {
  const [params, setParams] = useSearchParams();
  const [round, setRound] = useState(0);
  const from = parseGear(params.get('from'));
  const reply = from === null ? null : parseGear(params.get('reply'));
  const restart = () => {
    setParams({});
    setRound((current) => current + 1);
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      <header className="lesson-header">
        <div>
          <h1 className="section-title">The Secret Machine</h1>
          <p className="lesson-description">Two people can agree on a secret word while everyone watches. This machine does it with two gears.</p>
        </div>
      </header>
      <Exchange key={`${from}-${reply}-${round}`} from={from} reply={reply} onRestart={restart} />
      <p className="max-w-[60ch] text-sm text-[var(--muted)]">
        This is a toy with {DIAL_TEETH} teeth, so never use it for a real secret. The arithmetic is the real thing: see it in <Link to={ROUTES.DIFFIE_HELLMAN} className="underline">Diffie-Hellman key exchange</Link>.
      </p>
    </div>
  );
};
