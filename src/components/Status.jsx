import { labFacts } from '../data/homelab';

const LABEL = { running: 'Running', racked: 'Racked', planned: 'Planned' };

/** Solid mark for running, solid redline for racked, dashed redline for planned. */
export default function Status({ value }) {
  if (!LABEL[value]) return null;
  return <span className={`status status--${value}`}>{LABEL[value]}</span>;
}

/**
 * Row header for the lab status tables (labFacts by default). A row that continues the one above
 * shows no label, but still names its group for screen readers.
 */
export function RowHead({ label, i, rows = labFacts }) {
  if (label) return <th scope="row">{label}</th>;
  let j = i;
  while (j > 0 && !rows[j].label) j -= 1;
  return (
    <th scope="row" className="is-cont">
      <span className="sr-only">{rows[j].label}</span>
    </th>
  );
}
