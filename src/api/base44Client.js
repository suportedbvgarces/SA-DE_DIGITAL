import { appParams } from '@/lib/app-params';
const BASE_URL = '/api';
async function request(path, options = {}) {
  const res = await fetch(BASE_URL + path, { headers: { 'Content-Type': 'application/json' }, ...options });
  if (!res.ok) throw new Error('Erro API: ' + res.status);
  return res.json();
}
export const base44 = {
  entities: {
    Patient: { list: () => request('/patients'), create: (d) => request('/patients', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(d) }), delete: (id) => request(`/patients/${id}`, { method: 'DELETE' }) },
    Appointment: { list: () => request('/appointments'), create: (d) => request('/appointments', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/appointments/${id}`, { method: 'PUT', body: JSON.stringify(d) }), delete: (id) => request(`/appointments/${id}`, { method: 'DELETE' }) },
    Professional: { list: () => request('/professionals'), create: (d) => request('/professionals', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/professionals/${id}`, { method: 'PUT', body: JSON.stringify(d) }), delete: (id) => request(`/professionals/${id}`, { method: 'DELETE' }) },
    HealthUnit: { list: () => request('/health-units'), create: (d) => request('/health-units', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/health-units/${id}`, { method: 'PUT', body: JSON.stringify(d) }), delete: (id) => request(`/health-units/${id}`, { method: 'DELETE' }) },
    MedicalRecord: { list: () => request('/medical-records'), create: (d) => request('/medical-records', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/medical-records/${id}`, { method: 'PUT', body: JSON.stringify(d) }), delete: (id) => request(`/medical-records/${id}`, { method: 'DELETE' }) },
    Medication: { list: () => request('/medications'), create: (d) => request('/medications', { method: 'POST', body: JSON.stringify(d) }), update: (id, d) => request(`/medications/${id}`, { method: 'PUT', body: JSON.stringify(d) }), delete: (id) => request(`/medications/${id}`, { method: 'DELETE' }) }
  }
};
