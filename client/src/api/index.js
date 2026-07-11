import api from './client.js';

// --- Auth -------------------------------------------------------------------
export const authApi = {
  register: (payload) => api.post('/auth/register', payload).then((r) => r.data),
  login: (payload) => api.post('/auth/login', payload).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};

// --- Countries --------------------------------------------------------------
export const countryApi = {
  list: () => api.get('/countries').then((r) => r.data),
  get: (id) => api.get(`/countries/${id}`).then((r) => r.data),
  states: (id) => api.get(`/countries/${id}/states`).then((r) => r.data),
  create: (payload) => api.post('/countries', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/countries/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/countries/${id}`).then((r) => r.data),
};

// --- States -----------------------------------------------------------------
export const stateApi = {
  list: (params) => api.get('/states', { params }).then((r) => r.data),
  get: (id) => api.get(`/states/${id}`).then((r) => r.data),
  districts: (id) => api.get(`/states/${id}/districts`).then((r) => r.data),
  create: (payload) => api.post('/states', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/states/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/states/${id}`).then((r) => r.data),
};

// --- Districts --------------------------------------------------------------
export const districtApi = {
  list: (params) => api.get('/districts', { params }).then((r) => r.data),
  get: (id) => api.get(`/districts/${id}`).then((r) => r.data),
  localBodies: (id) => api.get(`/districts/${id}/local-bodies`).then((r) => r.data),
  create: (payload) => api.post('/districts', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/districts/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/districts/${id}`).then((r) => r.data),
};

// --- Local bodies -----------------------------------------------------------
export const localBodyApi = {
  list: (params) => api.get('/local-bodies', { params }).then((r) => r.data),
  get: (id) => api.get(`/local-bodies/${id}`).then((r) => r.data),
  create: (payload) => api.post('/local-bodies', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/local-bodies/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/local-bodies/${id}`).then((r) => r.data),
};

// --- Representatives --------------------------------------------------------
export const representativeApi = {
  list: (params) => api.get('/representatives', { params }).then((r) => r.data),
  get: (id) => api.get(`/representatives/${id}`).then((r) => r.data),
  create: (payload) => api.post('/representatives', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/representatives/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/representatives/${id}`).then((r) => r.data),
};

// --- Departments ------------------------------------------------------------
export const departmentApi = {
  list: (params) => api.get('/departments', { params }).then((r) => r.data),
  get: (id) => api.get(`/departments/${id}`).then((r) => r.data),
  create: (payload) => api.post('/departments', payload).then((r) => r.data),
  update: (id, payload) => api.put(`/departments/${id}`, payload).then((r) => r.data),
  remove: (id) => api.delete(`/departments/${id}`).then((r) => r.data),
};

// --- Bookmarks --------------------------------------------------------------
export const bookmarkApi = {
  list: () => api.get('/bookmarks').then((r) => r.data),
  add: (representativeId) => api.post('/bookmarks', { representativeId }).then((r) => r.data),
  remove: (representativeId) => api.delete(`/bookmarks/${representativeId}`).then((r) => r.data),
};

// --- Admin ------------------------------------------------------------------
export const adminApi = {
  stats: () => api.get('/admin/stats').then((r) => r.data),
  users: () => api.get('/admin/users').then((r) => r.data),
  aiAssistant: (prompt, model) => api.post('/admin/ai-assistant', { prompt, model }).then((r) => r.data),
};
