import { useSyncExternalStore, type ReactNode } from 'react';
import { m } from 'framer-motion';
import {
  SCENE_LOCKS,
  SCENE_STEPS,
  sceneState,
  type LockId,
  type SceneEdgeId,
  type SceneNodeId,
  type WireMode,
} from '@/data/whyScene';

interface Layout {
  width: number;
  height: number;
  nodeW: number;
  nodeH: number;
  readW: number;
  nodes: Record<SceneNodeId, { x: number; y: number }>;
}

const LABELS: Record<SceneNodeId, { label: string; caption: string }> = {
  phone: { label: 'Your phone', caption: 'banking app' },
  wifi: { label: 'Café Wi-Fi', caption: 'or cell network' },
  internet: { label: 'The internet', caption: 'many routers' },
  bank: { label: 'Bank server', caption: 'your bank' },
  passwords: { label: 'Password store', caption: 'salted hashes' },
  updates: { label: 'Update server', caption: 'signed builds' },
  eavesdropper: { label: 'Eavesdropper', caption: 'same café Wi-Fi' },
};

// Wide: one row of four stops with a second row beneath. Tall: two columns so it reads at 390px.
const WIDE: Layout = {
  width: 640, height: 366, nodeW: 128, nodeH: 78, readW: 140,
  nodes: {
    phone: { x: 80, y: 62 }, wifi: { x: 240, y: 62 }, internet: { x: 400, y: 62 }, bank: { x: 560, y: 62 },
    eavesdropper: { x: 240, y: 236 }, updates: { x: 400, y: 236 }, passwords: { x: 560, y: 236 },
  },
};
const TALL: Layout = {
  width: 360, height: 612, nodeW: 124, nodeH: 78, readW: 128,
  nodes: {
    phone: { x: 72, y: 48 }, wifi: { x: 72, y: 198 }, internet: { x: 72, y: 348 }, bank: { x: 72, y: 498 },
    eavesdropper: { x: 288, y: 198 }, updates: { x: 288, y: 348 }, passwords: { x: 288, y: 498 },
  },
};

const EDGES: Record<SceneEdgeId, [SceneNodeId, SceneNodeId]> = {
  'phone-wifi': ['phone', 'wifi'],
  'wifi-internet': ['wifi', 'internet'],
  'internet-bank': ['internet', 'bank'],
  'bank-passwords': ['bank', 'passwords'],
  'updates-internet': ['updates', 'internet'],
  'eavesdropper-wifi': ['eavesdropper', 'wifi'],
};
const TUNNEL_EDGES: SceneEdgeId[] = ['phone-wifi', 'wifi-internet', 'internet-bank'];

const FULL_ROUTE: SceneNodeId[] = ['phone', 'wifi', 'internet', 'bank'];
const STEP_ROUTES: Record<string, { route: SceneNodeId[]; oneWay?: boolean }> = {
  password: { route: ['bank', 'passwords'] },
  update: { route: ['updates', 'internet', 'wifi', 'phone'], oneWay: true },
};

const PLAIN_LINES = ['GET /balance', 'cookie: session=a81f…', 'balance: $1,284.50'];
const CIPHER_LINES = ['9f 3a c1 7e 02 b4', 'd8 5e 91 6a 27 f0', 'c3 8d 14 e6 5b a9'];
const READOUT: Record<WireMode, { lines: string[]; note: string }> = {
  plain: { lines: PLAIN_LINES, note: 'Sees: readable text' },
  handshake: { lines: ['hello, public key', 'hello, certificate', 'no balance yet'], note: 'Sees: handshake only' },
  cipher: { lines: CIPHER_LINES, note: 'Sees: scrambled bytes' },
  impostor: { lines: ['“Bank” sign-in', 'password: received', 'not the real bank'], note: 'Fake bank got: sign-in' },
};

const WIDE_QUERY = '(min-width: 640px)';
function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(WIDE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
const useIsWide = (): boolean =>
  useSyncExternalStore(subscribe, () => window.matchMedia(WIDE_QUERY).matches, () => true);

type Point = { x: number; y: number };

function edgePoints(layout: Layout, from: SceneNodeId, to: SceneNodeId) {
  const a = layout.nodes[from];
  const b = layout.nodes[to];
  if (a.y === b.y) {
    const dir = b.x > a.x ? 1 : -1;
    return { x1: a.x + (dir * layout.nodeW) / 2, y1: a.y, x2: b.x - (dir * layout.nodeW) / 2, y2: b.y };
  }
  const dir = b.y > a.y ? 1 : -1;
  return { x1: a.x, y1: a.y + (dir * layout.nodeH) / 2, x2: b.x, y2: b.y - (dir * layout.nodeH) / 2 };
}

/** Simple geometric pictograms drawn around 0,0 in a 28 unit box. */
function Pictogram({ id, impostor }: { id: SceneNodeId; impostor: boolean }): ReactNode {
  const bank = (
    <>
      <path d="M-13 -5 L0 -13 L13 -5 Z" />
      <path d="M-8 -1V9M-3 -1V9M3 -1V9M8 -1V9M-13 12H13" />
    </>
  );
  if (id === 'eavesdropper') {
    return impostor ? bank : (
      <>
        <circle cx="0" cy="-6" r="6" />
        <path d="M-12 13a12 9 0 0 1 24 0" />
        <path d="M-9 -8a9 9 0 0 1 18 0M-10 -8v5M10 -8v5" />
      </>
    );
  }
  switch (id) {
    case 'phone':
      return (<><rect x="-8" y="-13" width="16" height="26" rx="3" /><path d="M-3 9H3" /></>);
    case 'wifi':
      return (<><path d="M-12 -2a17 17 0 0 1 24 0M-8 3a11 11 0 0 1 16 0" /><circle cx="0" cy="9" r="1.8" className="why-icon-dot" /></>);
    case 'internet':
      return (<><circle r="12" /><ellipse rx="5" ry="12" /><path d="M-12 0H12" /></>);
    case 'bank':
      return bank;
    case 'passwords':
      return (<><ellipse cy="-8" rx="11" ry="4" /><path d="M-11 -8V8a11 4 0 0 0 22 0V-8M-11 0a11 4 0 0 0 22 0" /></>);
    case 'updates':
      return (<><path d="M0 -13L12 -7V7L0 13L-12 7V-7Z" /><path d="M-12 -7L0 0L12 -7M0 0V13" /></>);
  }
}

interface LockBadgeProps {
  id: LockId;
  at: Point;
  on: boolean;
  fresh: boolean;
  reducedMotion: boolean;
  onToggle?: (id: LockId) => void;
}

/** Mouse-only duplicate of the accessible chip in the counter strip (an svg with role img hides its children). */
function LockBadge({ id, at, on, fresh, reducedMotion, onToggle }: LockBadgeProps) {
  const body = (
    <>
      <circle r="13" className="why-badge-disc" />
      <rect x="-5" y="-0.5" width="10" height="8" rx="1" className="why-badge-body" />
      <path d={on ? 'M-2.8 -0.5V-3.2a2.8 2.8 0 0 1 5.6 0V-0.5' : 'M-2.8 -0.5V-3.2a2.8 2.8 0 0 1 5.6 0'} className="why-badge-shackle" transform={on ? undefined : 'translate(5 -2) rotate(25)'} />
    </>
  );
  return (
    <g transform={`translate(${at.x} ${at.y})`} className={`why-badge${on ? '' : ' is-off'}${onToggle ? ' is-live' : ''}`}>
      <m.g
        key={`${id}-${on}`}
        initial={reducedMotion || !fresh ? false : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 16 }}
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
      >
        {body}
      </m.g>
      {onToggle && (
        <circle r="18" className="why-badge-hit" onClick={() => onToggle(id)} />
      )}
    </g>
  );
}

function Readout({ at, w, lines, tone, title }: { at: Point; w: number; lines: string[]; tone: 'quiet' | 'alert'; title: string }) {
  const h = 10 + lines.length * 12;
  return (
    <g className={`why-readout is-${tone}`} transform={`translate(${at.x - w / 2} ${at.y})`}>
      <rect width={w} height={h} rx="2" />
      <text x="8" y="-5" className="why-readout-title">{title}</text>
      {lines.map((line, i) => (
        <text key={line} x="8" y={15 + i * 12} className="why-cipher">{line}</text>
      ))}
    </g>
  );
}

function Packet({ route, oneWay, layout, wire, reducedMotion }: {
  route: SceneNodeId[]; oneWay: boolean; layout: Layout; wire: WireMode; reducedMotion: boolean;
}) {
  const hidden = wire === 'cipher' || wire === 'handshake';
  const path: SceneNodeId[] = wire === 'impostor' && route[route.length - 1] === 'bank' && route.length === 4
    ? ['phone', 'wifi', 'eavesdropper']
    : route;
  const pts = path.map((id) => layout.nodes[id]);
  const full = oneWay ? pts : [...pts, ...[...pts].slice(0, -1).reverse()];
  const request = wire === 'impostor' ? 'sign in?' : hidden ? '9f 3a c1' : route[0] === 'updates' ? 'new app' : 'balance?';
  const response = wire === 'impostor' ? 'password?' : hidden ? 'b4 d8 5e' : route[0] === 'updates' ? '' : '$1,284.50';

  const dist = [0];
  for (let i = 1; i < full.length; i++) dist.push(dist[i - 1] + Math.hypot(full[i].x - full[i - 1].x, full[i].y - full[i - 1].y));
  const total = dist[dist.length - 1] || 1;
  const times = dist.map((d) => d / total);
  const half = oneWay ? 1 : dist[pts.length - 1] / total;
  const w = 66;

  if (reducedMotion) {
    const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    return (
      <g transform={`translate(${mid.x} ${mid.y})`} className="why-packet">
        <rect x={-w / 2} y="-9" width={w} height="18" rx="3" />
        <text textAnchor="middle" y="3.5" className="why-packet-text">{request}</text>
      </g>
    );
  }

  const duration = 2.2 * Math.max(2, pts.length) * (oneWay ? 1 : 1.7);
  return (
    <m.g
      className="why-packet"
      initial={{ x: full[0].x, y: full[0].y }}
      animate={{ x: full.map((p) => p.x), y: full.map((p) => p.y) }}
      transition={{ duration, times, repeat: Infinity, ease: 'linear' }}
    >
      <rect x={-w / 2} y="-9" width={w} height="18" rx="3" />
      <PacketLabels request={request} response={response} half={half} oneWay={oneWay} duration={duration} />
    </m.g>
  );
}

function PacketLabels({ request, response, half, oneWay, duration }: { request: string; response: string; half: number; oneWay: boolean; duration: number }) {
  const eps = 0.001;
  return (
    <>
      <m.text
        textAnchor="middle" y="3.5" className="why-packet-text"
        initial={{ opacity: 1 }}
        animate={{ opacity: oneWay ? [1, 1] : [1, 1, 0, 0] }}
        transition={{ duration, times: oneWay ? [0, 1] : [0, half - eps, half, 1], repeat: Infinity, ease: 'linear' }}
      >
        {request}
      </m.text>
      {!oneWay && (
        <m.text
          textAnchor="middle" y="3.5" className="why-packet-text"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0, 1, 1] }}
          transition={{ duration, times: [0, half - eps, half, 1], repeat: Infinity, ease: 'linear' }}
        >
          {response}
        </m.text>
      )}
    </>
  );
}

interface WhySceneProps {
  stepIndex: number;
  reducedMotion: boolean;
  removed?: LockId[];
  /** Present only once the guided steps are done; makes the on-scene lock badges clickable. */
  onToggleLock?: (id: LockId) => void;
}

export const WhyScene = ({ stepIndex, reducedMotion, removed = [], onToggleLock }: WhySceneProps) => {
  const wide = useIsWide();
  const layout = wide ? WIDE : TALL;
  const step = SCENE_STEPS[stepIndex];
  const state = sceneState(stepIndex, removed);
  const tunnel = state.on.includes('encrypted-data') && state.on.includes('key-exchange');
  const impostor = state.wire === 'impostor';
  const activeNodes = new Set<SceneNodeId>(step.nodes);
  const activeEdges = new Set<SceneEdgeId>(step.edges);
  const leaking = state.wire === 'plain' || impostor;
  const nodeIds = Object.keys(LABELS) as SceneNodeId[];
  const edgeIds = Object.keys(EDGES) as SceneEdgeId[];
  const routeSpec = STEP_ROUTES[step.id] ?? { route: FULL_ROUTE };
  const readout = READOUT[state.wire];
  const earnedAll = SCENE_STEPS.slice(0, stepIndex + 1).flatMap((s) => s.locks);
  const offLabels = SCENE_LOCKS.filter((l) => removed.includes(l.id) && earnedAll.includes(l.id)).map((l) => l.label.toLowerCase());

  const wireWords: Record<WireMode, string> = {
    plain: 'The eavesdropper can read the traffic as plain text, including the balance and a session cookie.',
    handshake: 'The eavesdropper sees only the public handshake messages.',
    cipher: 'The eavesdropper sees only scrambled bytes.',
    impostor: 'A fake bank on the café network answers instead of the real one and receives your password.',
  };
  const desc =
    `Diagram of a request travelling from your phone through café Wi-Fi and the internet to your bank server, with a password store beside the bank, an update server beside the internet and an eavesdropper beside the Wi-Fi. ` +
    `Step ${stepIndex + 1} of ${SCENE_STEPS.length}: ${step.title}. ${wireWords[state.wire]} ` +
    `Protections shown: ${state.on.length} of ${SCENE_LOCKS.length}.` +
    (offLabels.length ? ` Removed: ${offLabels.join(', ')}.` : '') +
    (state.passwordsLeak ? ' The password store has leaked and a password is readable.' : '') +
    (state.updateTampered ? ' A tampered update is installing.' : '');

  const lockAt = (id: LockId): Point => {
    const n = layout.nodes;
    switch (id) {
      case 'key-exchange': return { x: n.phone.x + layout.nodeW / 2, y: n.phone.y - layout.nodeH / 2 };
      case 'certificate': return { x: n.bank.x + layout.nodeW / 2, y: n.bank.y - layout.nodeH / 2 };
      case 'encrypted-data': {
        const p = edgePoints(layout, 'wifi', 'internet');
        return { x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 };
      }
      case 'salted-hash': return { x: n.passwords.x + layout.nodeW / 2, y: n.passwords.y - layout.nodeH / 2 };
      case 'signed-update': return { x: n.updates.x + layout.nodeW / 2, y: n.updates.y - layout.nodeH / 2 };
    }
  };
  const below = (id: SceneNodeId): Point => ({ x: layout.nodes[id].x, y: layout.nodes[id].y + layout.nodeH / 2 + 22 });

  return (
    <figure className="why-figure" data-reduced-motion={reducedMotion ? 'true' : 'false'} data-wire={state.wire}>
      <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="why-svg" role="img" aria-labelledby="why-svg-title why-svg-desc">
        <title id="why-svg-title">Checking your bank balance on your phone</title>
        <desc id="why-svg-desc">{desc}</desc>

        {tunnel &&
          TUNNEL_EDGES.map((id) => {
            const p = edgePoints(layout, ...EDGES[id]);
            return <line key={`tunnel-${id}`} {...p} className="why-tunnel" />;
          })}

        {edgeIds.map((id) => {
          const p = edgePoints(layout, ...EDGES[id]);
          const snoop = id === 'eavesdropper-wifi';
          const active = activeEdges.has(id) || (snoop && leaking);
          return <line key={id} {...p} className={`why-edge${active ? ' is-active' : ''}${snoop ? ' is-snoop' : ''}`} />;
        })}

        {nodeIds.map((id) => {
          const n = layout.nodes[id];
          const fake = id === 'eavesdropper' && impostor;
          const alert = fake || (id === 'passwords' && state.passwordsLeak) || (id === 'updates' && state.updateTampered);
          const active = activeNodes.has(id);
          const label = fake ? 'Fake “bank”' : LABELS[id].label;
          const caption = fake ? 'not your bank' : LABELS[id].caption;
          return (
            <g key={id} className={`why-node${active ? ' is-active' : ''}${id === 'eavesdropper' ? ' is-outsider' : ''}${alert ? ' is-alert' : ''}`}>
              <rect x={n.x - layout.nodeW / 2} y={n.y - layout.nodeH / 2} width={layout.nodeW} height={layout.nodeH} rx="3" />
              <g transform={`translate(${n.x} ${n.y - 13})`} className="why-icon">
                <Pictogram id={id} impostor={fake} />
              </g>
              <text x={n.x} y={n.y + 22} textAnchor="middle" className="why-node-label">{label}</text>
              <text x={n.x} y={n.y + 34} textAnchor="middle" className="why-node-caption">{caption}</text>
            </g>
          );
        })}

        <Packet
          key={`${step.id}-${state.wire}-${layout.width}-${reducedMotion}`}
          route={routeSpec.route}
          oneWay={routeSpec.oneWay ?? false}
          layout={layout}
          wire={state.wire}
          reducedMotion={reducedMotion}
        />

        <Readout at={below('eavesdropper')} w={layout.readW} lines={readout.lines} tone={leaking ? 'alert' : 'quiet'} title={readout.note} />
        {state.passwordsLeak && <Readout at={below('passwords')} w={layout.readW} lines={['hash 5f4dcc3b…', 'matches “password”', 'in a lookup table']} tone="alert" title="Leaked store" />}
        {state.updateTampered && <Readout at={below('updates')} w={layout.readW} lines={['signature: none', 'edited update', 'installs anyway']} tone="alert" title="Update check" />}

        {SCENE_LOCKS.map(({ id }) => {
          if (!earnedAll.includes(id)) return null;
          const on = state.on.includes(id);
          return (
            <LockBadge
              key={id}
              id={id}
              at={lockAt(id)}
              on={on}
              fresh={on && step.locks.includes(id) || !on}
              reducedMotion={reducedMotion}
              onToggle={onToggleLock}
            />
          );
        })}
      </svg>
      <figcaption className="atlas-figure-caption"><span>Fig. 00</span> One balance check, drawn as the path the request takes. The packet carries your request out and the answer back.</figcaption>
    </figure>
  );
};
