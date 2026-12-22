import { useId, useState, type ReactNode } from 'react';

/**
 * Detail that is always shown on a wide screen and folded behind a button on a
 * phone, so the page stays short enough to read. Nothing inside may carry
 * `data-b`: the fold itself is the element that gets assembled.
 */
export default function Fold({ what, children }: { what: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`fold${open ? ' open' : ''}`} data-b>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        {open ? `Hide ${what}` : `Show ${what}`}
      </button>
      <div className="fold-body" id={id}>
        {children}
      </div>
    </div>
  );
}
