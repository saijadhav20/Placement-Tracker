async function request(path = '', options = {}) {
  const res = await fetch(`/api/applications${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  }).catch(() => { throw new Error('Cannot reach the server. Check that the API is running.'); });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new Error(data?.error || 'Request failed. Check that the API is running.');
  return data;
}

export const listApplications = (params) => request(`?${new URLSearchParams(params)}`);
export const createApplication = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const updateApplication = (id, body) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify(body) });
export const deleteApplication = (id) => request(`/${id}`, { method: 'DELETE' });
export const STATUSES = ['Applied', 'Online test', 'Interview', 'Offer', 'Rejected'];
