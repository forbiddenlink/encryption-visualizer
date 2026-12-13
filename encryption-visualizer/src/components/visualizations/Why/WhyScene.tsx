import { useSyncExternalStore } from 'react';
import {
  SCENE_LOCKS,
  SCENE_STEPS,
  locksThroughStep,
  type LockId,
  type SceneEdgeId,
  type SceneNodeId,
} from '@/data/whyScene';

interface NodeSpec {
  x: number;
  y: number;
  label: string;
  caption: string;
}

interface Layout {
  width: number;
  height: number;
  nodeW: number;
  nodeH: number;
  nodes: Record<SceneNodeId, { x: number; y: number }>;
}

const LABELS: Record<SceneNodeId, { label: string; caption: string }> = {
  phone: { label: 'Your phone', caption: 'banking app' },
  wifi: { label: 'Café Wi-Fi', caption: 'or cell network' },
  internet: { label: 'The internet', caption: 'many routers' },
  bank: { label: 'Bank server', caption: 'your bank' },
  passwords: { label: 'Password store', caption: 'salted hashes' },
  updates: { label: 'Update server', caption: 'signed app builds' },
  eavesdropper: { label: 'Eavesdropper', caption: 'same café Wi-Fi' },
};

// Wide: one row of four stops with a second row beneath. Tall: one column so it reads at 390px.
const WIDE: Layout = {
  width: 640, height: 330, nodeW: 128, nodeH: 64,
  nodes: {
    phone: { x: 80, y: 80 }, wifi: { x: 240, y: 80 }, internet: { x: 400, y: 80 }, bank: { x: 560, y: 80 },
    eavesdropper: { x: 240, y: 250 }, updates: { x: 400, y: 250 }, passwords: { x: 560, y: 250 },
  },
};
const TALL: Layout = {
  width: 360, height: 440, nodeW: 130, nodeH: 64,
  nodes: {
    phone: { x: 80, y: 50 }, wifi: { x: 80, y: 160 }, internet: { x: 80, y: 270 }, bank: { x: 80, y: 380 },
    eavesdropper: { x: 280, y: 160 }, updates: { x: 280, y: 270 }, passwords: { x: 280, y: 380 },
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

const LOCK_NODE: Record<LockId, SceneNodeId> = {
  'key-exchange': 'phone',
  certificate: 'bank',
  'encrypted-data': 'internet',
  'salted-hash': 'passwords',
  'signed-update': 'updates',
};

const WIDE_QUERY = '(min-width: 640px)';
function subscribe(onChange: () => void): () => void {
  const media = window.matchMedia(WIDE_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}
const useIsWide = (): boolean =>
  useSyncExternalStore(subscribe, () => window.matchMedia(WIDE_QUERY).matches, () => true);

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

interface WhySceneProps {
  stepIndex: number;
  reducedMotion: boolean;
}

export const WhyScene = ({ stepIndex, reducedMotion }: WhySceneProps) => {
  const wide = useIsWide();
  const layout = wide ? WIDE : TALL;
  const step = SCENE_STEPS[stepIndex];
  const earned = locksThroughStep(stepIndex);
  const tunnel = earned.includes('encrypted-data');
  const activeNodes = new Set<SceneNodeId>(step.nodes);
  const activeEdges = new Set<SceneEdgeId>(step.edges);
  const highlighted = step.nodes.map((id) => LABELS[id].label).join(', ');
  const nodeIds = Object.keys(LABELS) as SceneNodeId[];
  const edgeIds = Object.keys(EDGES) as SceneEdgeId[];

  return (
    <figure className="why-figure" data-reduced-motion={reducedMotion ? 'true' : 'false'}>
      <svg
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="why-svg"
        role="img"
        aria-labelledby="why-svg-title why-svg-desc"
      >
        <title id="why-svg-title">Checking your bank balance on your phone</title>
        <desc id="why-svg-desc">
          {`Diagram of a request travelling from your phone through café Wi-Fi and the internet to your bank server, with a password store beside the bank, an update server beside the internet and an eavesdropper beside the Wi-Fi. Step ${stepIndex + 1} of ${SCENE_STEPS.length}: ${step.title}. Highlighted: ${highlighted}. Protections shown: ${earned.length} of ${SCENE_LOCKS.length}.`}
        </desc>

        {tunnel &&
          TUNNEL_EDGES.map((id) => {
            const p = edgePoints(layout, ...EDGES[id]);
            return <line key={`tunnel-${id}`} {...p} className="why-tunnel" />;
          })}

        {edgeIds.map((id) => {
          const p = edgePoints(layout, ...EDGES[id]);
          const active = activeEdges.has(id);
          return (
            <line
              key={id}
              {...p}
              className={`why-edge${active ? ' is-active' : ''}${active && id === 'eavesdropper-wifi' ? ' is-snoop' : ''}`}
            />
          );
        })}

        {activeEdges.has('eavesdropper-wifi') &&
          (() => {
            const p = edgePoints(layout, ...EDGES['eavesdropper-wifi']);
            const mx = (p.x1 + p.x2) / 2;
            const my = (p.y1 + p.y2) / 2;
            return wide ? (
              <text x={mx + 10} y={my + 3} className="why-cipher">9f 3a c1 7e</text>
            ) : (
              <text x={mx} y={my - 7} textAnchor="middle" className="why-cipher">9f 3a c1</text>
            );
          })()}

        {nodeIds.map((id) => {
          const n: NodeSpec = { ...layout.nodes[id], ...LABELS[id] };
          const active = activeNodes.has(id);
          return (
            <g key={id} className={`why-node${active ? ' is-active' : ''}${id === 'eavesdropper' ? ' is-outsider' : ''}`}>
              <rect x={n.x - layout.nodeW / 2} y={n.y - layout.nodeH / 2} width={layout.nodeW} height={layout.nodeH} rx="3" />
              <text x={n.x} y={n.y - 3} textAnchor="middle" className="why-node-label">{n.label}</text>
              <text x={n.x} y={n.y + 15} textAnchor="middle" className="why-node-caption">{n.caption}</text>
            </g>
          );
        })}

        {SCENE_LOCKS.map(({ id }) => {
          if (!earned.includes(id)) return null;
          const n = layout.nodes[LOCK_NODE[id]];
          const isNew = step.locks.includes(id);
          return (
            <g
              key={id}
              transform={`translate(${n.x + layout.nodeW / 2} ${n.y - layout.nodeH / 2})`}
              className={`why-badge${isNew ? ' is-new' : ''}`}
            >
              <circle r="12" />
              <rect x="-4.5" y="-0.5" width="9" height="7.5" rx="1" className="why-badge-body" />
              <path d="M-2.6 -0.5V-3a2.6 2.6 0 0 1 5.2 0V-0.5" className="why-badge-shackle" />
            </g>
          );
        })}
      </svg>
      <figcaption className="atlas-figure-caption"><span>Fig. 00</span> One balance check, drawn as the path the request takes. Highlighted parts belong to the current step.</figcaption>
    </figure>
  );
};
