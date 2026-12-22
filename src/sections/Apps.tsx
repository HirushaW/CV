import type { ComponentType } from 'react';
import { BuildGroup } from '../build/Build';
import Fold from '../components/Fold';
import Gallery from '../components/Gallery';
import SectionHead from '../components/SectionHead';
import { apps, photos } from '../content';
import HandDemo from '../demos/HandDemo';
import LoopDemo from '../demos/LoopDemo';
import MomentDemo from '../demos/MomentDemo';

const DEMOS: Record<string, ComponentType> = {
  curzor: HandDemo,
  clipper: MomentDemo,
  pipelines: LoopDemo,
};

/** Software built outside the laboratory: a red field with one plate per project. */
export default function Apps() {
  return (
    <BuildGroup as="section" id="apps" className="section apps">
      <div className="wrap">
        <SectionHead id="apps" title={apps.title} sub={apps.intro} />
        <div className="app-list">
          {apps.items.map((a) => {
            const Demo = DEMOS[a.key];
            return (
              <article className={`app app-${a.key}`} key={a.key}>
                <div className="app-text">
                  <h3 data-b>{a.title}</h3>
                  <p className="app-line" data-b>
                    {a.line}
                  </p>
                  <p className="app-summary" data-b>
                    {a.summary}
                  </p>
                  {a.points.length > 0 && (
                    <Fold what="details">
                      <ul className="points">
                        {a.points.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </Fold>
                  )}
                  <ul className="chips" data-b>
                    {a.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  <p className="supervisor" data-b>
                    {a.when} · {a.meta}
                  </p>
                  {a.links.length > 0 && (
                    <div className="app-links" data-b>
                      {a.links.map((l) => (
                        <a key={l.href} className="btn" href={l.href} target="_blank" rel="noreferrer">
                          {l.label} <span aria-hidden="true">↗</span>
                        </a>
                      ))}
                    </div>
                  )}
                </div>
                <div className="app-demo" data-b>
                  <Demo />
                </div>
                <Gallery set={photos[a.key]} />
              </article>
            );
          })}
        </div>
      </div>
    </BuildGroup>
  );
}
