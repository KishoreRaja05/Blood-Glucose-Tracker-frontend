const rawApiUrl =
  import.meta.env.VITE_API_URL || 'http://localhost:8003/api';
const trimmedApiUrl = rawApiUrl.replace(/\/+$/, '');
// The API mounts every route under /api. Accept a bare origin in VITE_API_URL
// (e.g. https://sweety-api.onrender.com) without breaking local /api defaults.
const API_BASE_URL = /\/api$/i.test(trimmedApiUrl)
  ? trimmedApiUrl
  : `${trimmedApiUrl}/api`;

const TOKEN_KEY = 'sweety_token';

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function apiRequest(path, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed');
    error.status = response.status;
    throw error;
  }
  return data;
}

export const authApi = {
  register: (payload) =>
    apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  me: () => apiRequest('/auth/me'),
  updateMe: (payload) =>
    apiRequest('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

function buildReadingsQuery(params = {}) {
  const query = new URLSearchParams();
  for (const key of ['date', 'from', 'to', 'slot', 'patientId']) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  }
  for (const key of ['minValue', 'maxValue', 'page', 'limit']) {
    const value = params[key];
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  }
  return query.toString();
}

export const readingsApi = {
  list: (params = {}) => {
    const qs = buildReadingsQuery(params);
    return apiRequest(`/readings${qs ? `?${qs}` : ''}`);
  },
  create: (payload) =>
    apiRequest('/readings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    apiRequest(`/readings/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    apiRequest(`/readings/${id}`, {
      method: 'DELETE',
    }),
};

export const reportsApi = {
  getByDate: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/reports${qs}`);
  },
  getDaily: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/reports/daily${qs}`);
  },
  getMonthToDate: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/reports/month-to-date${qs}`);
  },
  getMonthly: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/reports/monthly${qs}`);
  },
  getAnalytics: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/reports/analytics${qs}`);
  },
};

export const dashboardApi = {
  get: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/dashboard${qs}`);
  },
};

export const analyticsApi = {
  get: (date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/analytics${qs}`);
  },
};

export const doctorApi = {
  listPatients: () => apiRequest('/doctor/patients'),
  getPatientReports: (patientId, date) => {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    return apiRequest(`/doctor/patients/${patientId}/reports${qs}`);
  },
  listReadings: (params = {}) => {
    const qs = buildReadingsQuery(params);
    return apiRequest(`/doctor/readings${qs ? `?${qs}` : ''}`);
  },
  getAnalytics: (params = {}) => {
    const qs = buildReadingsQuery(params);
    return apiRequest(`/doctor/analytics${qs ? `?${qs}` : ''}`);
  },
};
