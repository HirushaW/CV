import { useEffect, useRef, useState } from 'react';
import { apps } from '../content';

/** Both pipelines as closed loops. The active step moves round by itself until
 *  the visitor picks one. */
export default function LoopDemo() {
  const root = useRef<HTMLDivElement>(null);
  const [lane, setLane] = useState(0);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let onScreen = false;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    if (root.current) io.observe(root.current);
    const id = window.setInterval(() => {
      if (onScreen && !document.hidden) setStep((s) => (s + 1) % 6);
    }, 2600);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, [auto]);

  return (
    <div className="demo ld" ref={root}>
      {apps.lanes.map((l, li) => (
        <div className={`ld-lane${li === lane ? ' on' : ''}`} key={l.name}>
          <h4>{l.name}</h4>
          <ol>
            {l.steps.map((s, si) => (
              <li key={s.name}>
                <button
                  type="button"
                  aria-pressed={li === lane && si === step}
                  className={si === step ? 'on' : ''}
                  onClick={() => {
                    setAuto(false);
                    setLane(li);
                    setStep(si);
                  }}
                >
                  <i>{si + 1}</i>
                  {s.name}
                </button>
              </li>
            ))}
          </ol>
          <p className="demo-say" aria-live={auto ? 'off' : 'polite'}>
            {l.steps[step].text}
          </p>
        </div>
      ))}
    </div>
  );
}
