const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8003/api';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('sweety_token');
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
    throw new Error(data.error || 'Request failed');
  }
  return data;
}
