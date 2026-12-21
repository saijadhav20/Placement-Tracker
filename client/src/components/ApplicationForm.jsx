import { useState } from 'react';

const EMPTY = { company: '', role: '', nextDate: '', notes: '' };

export default function ApplicationForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    const ok = await onAdd({ ...form, nextDate: form.nextDate || null });
    if (ok) setForm(EMPTY);
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="form">
      <label>Company<input name="company" value={form.company} onChange={change} required maxLength={80} /></label>
      <label>Role<input name="role" value={form.role} onChange={change} required maxLength={80} /></label>
      <label>Next test or interview<input type="date" name="nextDate" value={form.nextDate} onChange={change} /></label>
      <label>Notes<input name="notes" value={form.notes} onChange={change} maxLength={500} /></label>
      <button disabled={saving}>{saving ? 'Adding…' : 'Add application'}</button>
    </form>
  );
}
