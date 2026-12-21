import { STATUSES } from '../api.js';

const day = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export default function ApplicationList({ items, onStatus, onDelete }) {
  if (!items.length) return <p>No applications found. Add one above or change the filters.</p>;
  return (
    <ul className="list">
      {items.map((a) => (
        <li key={a._id} data-status={a.status}>
          <div>
            <strong>{a.company}</strong>, {a.role}
            {a.nextDate && <p>Next: {day(a.nextDate)}</p>}
            {a.notes && <p>{a.notes}</p>}
          </div>
          <select aria-label={`Status for ${a.company}`} value={a.status} onChange={(e) => onStatus(a._id, e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <button className="plain" onClick={() => window.confirm(`Delete ${a.company}?`) && onDelete(a._id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}
