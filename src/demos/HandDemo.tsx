import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { BONES, POSES, type Pose } from './poses';

// A drawn model of what Curzor does. Left: the camera view, where the fingertip
// moves inside the dashed active area. Right: the screen that area maps to.

const GESTURES: { pose: Pose; name: string; result: string }[] = [
  { pose: 'point', name: 'Point', result: 'The cursor follows your index fingertip.' },
  { pose: 'pinch_index', name: 'Index tap', result: 'Tap your index finger on your thumb to click. Hold it to drag.' },
  { pose: 'pinch_middle', name: 'Middle tap', result: 'Tap your middle finger on your thumb to right-click.' },
  { pose: 'two', name: 'Two fingers', result: 'Raise two fingers and move them to scroll.' },
  { pose: 'fist', name: 'Fist', result: 'Close your hand to move it back without moving the cursor.' },
  { pose: 'open', name: 'Open hand', result: 'Hold your hand open and still to pause or resume.' },
];

const HAND = 0.78;
const AREA = { x: 48, y: 12, w: 72, h: 40 };
const SCREEN = { x: 8, y: 9, w: 144, h: 90 };
const FINGERTIP: Partial<Record<Pose, number>> = { point: 8, pinch_index: 8, pinch_middle: 12 };
const clamp = (v: number) => Math.max(0, Math.min(1, v));

export default function HandDemo() {
  const [pose, setPose] = useState<Pose>('point');
  const root = useRef<HTMLDivElement>(null);
  const live = useRef({
    pose: 'point' as Pose,
    points: POSES.point.map((p) => [...p] as [number, number]),
    target: [0.35, 0.55],
    at: [0.35, 0.55],
    cursor: [0.35, 0.55],
    /** Where the cursor sits relative to the hand, after the hand was moved with a fist. */
    offset: [0, 0],
    scroll: 0,
    touched: false,
  });

  useEffect(() => {
    const host = root.current;
    if (!host) return;
    const q = (s: string) => host.querySelector<SVGElement>(s)!;
    const bones = Array.from(host.querySelectorAll('.hd-bone'));
    const joints = Array.from(host.querySelectorAll('.hd-joint'));
    const tip = q('.hd-tip');
    const cursor = q('.hd-cursor');
    const page = q('.hd-page');
    const menu = q('.hd-menu');
    const click = q('.hd-click');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let onScreen = false;
    const start = performance.now();

    const frame = (now: number) => {
      const s = live.current;
      if (!s.touched && !still) {
        const t = (now - start) / 1000;
        s.target = [0.5 + 0.36 * Math.sin(t * 0.8), 0.5 + 0.32 * Math.sin(t * 1.25 + 1)];
      }
      const before = s.at[1];
      const ease = still ? 1 : 0.16;
      s.at = s.at.map((v, i) => v + (s.target[i] - v) * ease);
      if (s.pose === 'two') s.scroll = Math.max(-26, Math.min(0, s.scroll + (s.at[1] - before) * 60));
      if (s.pose === 'point' || s.pose === 'pinch_index') s.cursor = s.at.map((v, i) => clamp(v + s.offset[i]));

      const goal = POSES[s.pose];
      s.points = s.points.map((p, i) => [
        p[0] + (goal[i][0] - p[0]) * (still ? 1 : 0.22),
        p[1] + (goal[i][1] - p[1]) * (still ? 1 : 0.22),
      ]);
      // The wrist sits where it must for the pointing fingertip to be on target.
      const wx = AREA.x + s.at[0] * AREA.w - POSES.point[8][0] * HAND;
      const wy = AREA.y + s.at[1] * AREA.h - POSES.point[8][1] * HAND;
      const xy = s.points.map(([x, y]) => [wx + x * HAND, wy + y * HAND]);
      BONES.forEach(([a, b], i) => {
        bones[i].setAttribute('x1', xy[a][0].toFixed(2));
        bones[i].setAttribute('y1', xy[a][1].toFixed(2));
        bones[i].setAttribute('x2', xy[b][0].toFixed(2));
        bones[i].setAttribute('y2', xy[b][1].toFixed(2));
      });
      xy.forEach(([x, y], i) => {
        joints[i].setAttribute('cx', x.toFixed(2));
        joints[i].setAttribute('cy', y.toFixed(2));
      });
      const k = FINGERTIP[s.pose];
      tip.style.opacity = k === undefined ? '0' : '1';
      const [tx, ty] = xy[k ?? 8];
      tip.setAttribute('cx', tx.toFixed(2));
      tip.setAttribute('cy', ty.toFixed(2));

      const cx = SCREEN.x + 4 + s.cursor[0] * (SCREEN.w - 14);
      const cy = SCREEN.y + 4 + s.cursor[1] * (SCREEN.h - 14);
      const put = `translate(${cx.toFixed(2)} ${cy.toFixed(2)})`;
      cursor.setAttribute('transform', put);
      click.setAttribute('transform', put);
      menu.setAttribute(
        'transform',
        `translate(${Math.min(cx + 4, SCREEN.x + SCREEN.w - 40).toFixed(2)} ${Math.min(cy + 4, SCREEN.y + SCREEN.h - 34).toFixed(2)})`,
      );
      page.setAttribute('transform', `translate(0 ${s.scroll.toFixed(2)})`);
      if (onScreen) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      onScreen = entry.isIntersecting;
      if (onScreen) raf = requestAnimationFrame(frame);
    });
    io.observe(host);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const choose = (next: Pose) => {
    const s = live.current;
    s.pose = next;
    s.offset = s.cursor.map((v, i) => v - s.at[i]);
    setPose(next);
  };

  const follow = (event: PointerEvent<SVGSVGElement>, box: typeof AREA) => {
    const r = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - r.left) / r.width) * 160;
    const y = ((event.clientY - r.top) / r.height) * 120;
    live.current.touched = true;
    if (box === SCREEN) live.current.offset = [0, 0];
    live.current.target = [clamp((x - box.x) / box.w), clamp((y - box.y) / box.h)];
  };

  const active = GESTURES.find((g) => g.pose === pose)!;

  return (
    <div className={`demo hd hd-${pose}`} ref={root}>
      <div className="hd-views">
        <figure>
          <svg
            viewBox="0 0 160 120"
            role="img"
            aria-label="Camera view: a hand drawn as 21 connected points"
            onPointerMove={(e) => follow(e, AREA)}
            onPointerDown={(e) => follow(e, AREA)}
          >
            <rect className="hd-area" {...{ x: AREA.x, y: AREA.y, width: AREA.w, height: AREA.h }} />
            {BONES.map((b) => (
              <line className="hd-bone" key={b.join('-')} />
            ))}
            {POSES.point.map((_, i) => (
              <circle className="hd-joint" key={i} r="1.5" />
            ))}
            <circle className="hd-tip" r="3.4" />
          </svg>
          <figcaption>Camera view</figcaption>
        </figure>
        <figure>
          <svg
            viewBox="0 0 160 120"
            role="img"
            aria-label={`Computer screen: ${active.result}`}
            onPointerMove={(e) => follow(e, SCREEN)}
            onPointerDown={(e) => follow(e, SCREEN)}
          >
            <defs>
              <clipPath id="hd-window">
                <rect x="28" y="28" width="104" height="58" />
              </clipPath>
            </defs>
            <path className="hd-stand" d="M68 99h24l4 12H64z" />
            <rect className="hd-screen" x={SCREEN.x} y={SCREEN.y} width={SCREEN.w} height={SCREEN.h} rx="3" />
            <rect className="hd-window" x="28" y="20" width="104" height="66" />
            <path className="hd-title" d="M28 28h104" />
            <g clipPath="url(#hd-window)">
              <g className="hd-page">
                <rect x="36" y="34" width="50" height="6" className="hd-head" />
                {[46, 52, 58, 64, 76, 82, 88, 94, 100].map((y, i) => (
                  <rect key={y} x="36" y={y} width={[86, 80, 88, 60, 84, 88, 74, 86, 40][i]} height="2.4" />
                ))}
              </g>
            </g>
            <g className="hd-menu">
              <rect width="32" height="26" />
              <path d="M5 7h20M5 13h15M5 19h18" />
            </g>
            <g className="hd-click">
              <circle r="8" />
            </g>
            <g className="hd-cursor">
              <path d="M0 0v11.5l3-3 2.3 5 2-1-2.3-4.8h4z" />
            </g>
          </svg>
          <figcaption>Your screen</figcaption>
        </figure>
      </div>
      <div className="hd-gestures" role="group" aria-label="Hand gesture">
        {GESTURES.map((g) => (
          <button key={g.pose} type="button" aria-pressed={g.pose === pose} onClick={() => choose(g.pose)}>
            {g.name}
          </button>
        ))}
      </div>
      <p className="demo-say" aria-live="polite">
        {active.result}
      </p>
      <p className="demo-note">Drawn model of the app. Move over either picture to steer.</p>
    </div>
  );
}
