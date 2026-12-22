import { useMemo, useState } from 'react';

// A small working model of how Clipper chooses clips: three signals are added
// up along the video, and the highest peaks that are far enough apart win.
// The signals are invented sample data; the selection below is really computed.

const STEPS = 300;
const LENGTH = 3 * 3600;
const GAP = Math.ceil(120 / (LENGTH / STEPS));
const W = 600;
const H = 150;

type Bump = [at: number, height: number, width: number];
const curve = (bumps: Bump[], phase: number) =>
  Array.from({ length: STEPS }, (_, i) => {
    const base = 0.1 + 0.05 * Math.sin(i / 9 + phase) + 0.03 * Math.sin(i / 3.7 + phase * 2);
    return bumps.reduce((v, [at, h, w]) => v + h * Math.exp(-(((i - at) / w) ** 2)), base);
  });

const SIGNALS = [
  {
    key: 'chat',
    label: 'Chat',
    reason: 'a chat spike',
    weight: 0.35,
    values: curve([[28, 0.55, 3], [71, 0.8, 4], [128, 0.3, 4], [166, 0.75, 3], [214, 0.35, 4], [259, 0.6, 3]], 0),
  },
  {
    key: 'replay',
    label: 'Most replayed',
    reason: 'heavy replays',
    weight: 0.25,
    values: curve([[29, 0.3, 5], [72, 0.6, 5], [101, 0.55, 4], [167, 0.75, 5], [236, 0.5, 5], [284, 0.35, 4]], 2),
  },
  {
    key: 'sound',
    label: 'Sound',
    reason: 'loud sound',
    weight: 0.2,
    values: curve([[27, 0.6, 2], [70, 0.35, 3], [127, 0.7, 3], [165, 0.65, 2], [213, 0.65, 3], [260, 0.3, 3], [283, 0.55, 2]], 4),
  },
];
const SCORE = SIGNALS[0].values.map((_, i) => SIGNALS.reduce((v, s) => v + s.weight * s.values[i], 0));
const TOP = Math.max(...SCORE);

function pick(count: number) {
  const chosen: number[] = [];
  const order = SCORE.map((_, i) => i)
    .filter((i) => i > 2 && i < STEPS - 3 && SCORE[i] >= SCORE[i - 1] && SCORE[i] > SCORE[i + 1])
    .sort((a, b) => SCORE[b] - SCORE[a]);
  for (const i of order) {
    if (chosen.length === count) break;
    if (chosen.every((c) => Math.abs(c - i) >= GAP)) chosen.push(i);
  }
  return chosen.sort((a, b) => a - b);
}

const x = (i: number) => (i / (STEPS - 1)) * W;
const line = (v: number[], top: number) =>
  v.map((n, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${(H - 8 - (n / top) * (H - 26)).toFixed(1)}`).join('');
const clock = (i: number) => {
  const s = Math.round((i / (STEPS - 1)) * LENGTH);
  return `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export default function MomentDemo() {
  const [count, setCount] = useState(5);
  const [wanted, setWanted] = useState(166);
  const clips = useMemo(() => pick(count), [count]);
  const selected = clips.reduce((best, c) => (Math.abs(c - wanted) < Math.abs(best - wanted) ? c : best));
  const reasons = SIGNALS.filter((s) => s.values[selected] > 0.45).map((s) => s.reason);

  return (
    <div className="demo md">
      <div className="md-main">
        <div className="md-map">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <path className="md-score" d={`${line(SCORE, TOP)}L${W} ${H}L0 ${H}Z`} />
            {SIGNALS.map((s) => (
              <path key={s.key} className={`md-line md-${s.key}`} d={line(s.values, 1)} vectorEffect="non-scaling-stroke" />
            ))}
          </svg>
          {clips.map((c, i) => (
            <button
              key={c}
              type="button"
              className="md-pin"
              style={{ left: `${(c / (STEPS - 1)) * 100}%` }}
              aria-pressed={c === selected}
              aria-label={`Clip ${i + 1}, at ${clock(c)}`}
              onClick={() => setWanted(c)}
            >
              <span>{i + 1}</span>
            </button>
          ))}
        </div>
        <ul className="md-legend">
          {SIGNALS.map((s) => (
            <li key={s.key} className={`md-${s.key}`}>
              <i aria-hidden="true" />
              {s.label}
            </li>
          ))}
        </ul>
        <label className="md-count">
          <span>How many clips</span>
          <input type="range" min={2} max={7} value={count} onChange={(e) => setCount(Number(e.target.value))} />
          <output>{count}</output>
        </label>
        <p className="demo-say" aria-live="polite">
          Clip {clips.indexOf(selected) + 1} starts near {clock(selected)}
          {reasons.length > 0 && `, chosen for ${reasons.join(' and ').replace(/ and (?=.* and )/g, ', ')}`}.
        </p>
        <p className="demo-note">Working model with sample data. Pick a marker or change the number of clips.</p>
      </div>
      <div className="md-frame" aria-hidden="true" key={selected}>
        <div className="md-cam">
          <i />
        </div>
        <div className="md-video">
          <span style={{ width: `${20 + (selected % 7) * 9}%` }} />
        </div>
        <p>
          <b>Captions</b> <b>word</b> <b>by</b> <b>word</b>
        </p>
      </div>
    </div>
  );
}
