import { sections } from '../content';

type Props = {
  id: string;
  title: string;
  sub?: string;
};

/** The tile styled like a periodic-table cell: position, symbol, section name. */
export function SectionTile({ id }: { id: string }) {
  const index = sections.findIndex((s) => s.id === id);
  const section = sections[index];
  return (
    <div className="tile" data-b aria-hidden="true">
      <span className="tile-n">{index + 1}</span>
      <span className="tile-s">{section.symbol}</span>
      <span className="tile-name">{section.label}</span>
    </div>
  );
}

/** The heading of each section. */
export default function SectionHead({ id, title, sub }: Props) {
  return (
    <header className="sec-head">
      <SectionTile id={id} />
      <div className="sec-head-text">
        <h2 data-b>{title}</h2>
        {sub && (
          <p className="sec-sub" data-b>
            {sub}
          </p>
        )}
      </div>
    </header>
  );
}
