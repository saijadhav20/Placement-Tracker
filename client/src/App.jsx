import { useCallback, useEffect, useRef, useState } from 'react';
import * as api from './api.js';
import ApplicationForm from './components/ApplicationForm.jsx';
import ApplicationList from './components/ApplicationList.jsx';

export default function App() {
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const latest = useRef(0); // ignore responses that arrive out of order

  const load = useCallback(async () => {
    const id = ++latest.current;
    try {
      const data = await api.listApplications({ status, q });
      if (id === latest.current) { setItems(data); setError(''); }
    } catch (e) {
      if (id === latest.current) setError(e.message);
    } finally {
      if (id === latest.current) setLoading(false);
    }
  }, [status, q]);

  // Always reload with the filters currently on screen, even after a slow save.
  const loadRef = useRef(load);
  loadRef.current = load;
  useEffect(() => { load(); }, [load]);

  async function run(action) {
    try {
      await action();
      await loadRef.current();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  return (
    <main>
      <h1>Placement tracker</h1>
      <ApplicationForm onAdd={(data) => run(() => api.createApplication(data))} />
      <div className="filters">
        <input aria-label="Search by company" placeholder="Search by company" value={q} onChange={(e) => setQ(e.target.value)} />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          {api.STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error && <p role="alert" className="error">{error}</p>}
      {loading ? <p>Loading…</p> : (
        <ApplicationList
          items={items}
          onStatus={(id, s) => run(() => api.updateApplication(id, { status: s }))}
          onDelete={(id) => run(() => api.deleteApplication(id))}
        />
      )}
    </main>
  );
}
