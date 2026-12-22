const configuredBase = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api';
export const API_BASE_URL = configuredBase.replace(/\/+$/, '');

export const session = {
  token: () => localStorage.getItem('flipplay_token'),
  role: () => localStorage.getItem('flipplay_role'),
  user: () => {
    try { return JSON.parse(localStorage.getItem('flipplay_user') || 'null'); }
    catch { return null; }
  },
  save(payload) {
    localStorage.setItem('flipplay_token', payload.access_token);
    localStorage.setItem('flipplay_role', payload.user.role);
    localStorage.setItem('flipplay_user', JSON.stringify(payload.user));
  },
  clear() {
    localStorage.removeItem('flipplay_token');
    localStorage.removeItem('flipplay_role');
    localStorage.removeItem('flipplay_user');
  },
};

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

function announceExpiredSession() {
  session.clear();
  sessionStorage.setItem('flipplay_notice', 'Sesi berakhir atau token tidak valid. Silakan login kembali.');
  if (location.pathname !== '/login') location.href = '/login';
}

// Semua request API terpusat di sini: base URL, Bearer token, parsing JSON, dan error.
export async function apiFetch(endpoint, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  const isFormData = options.body instanceof FormData;
  if (options.body && !isFormData) {
    headers.set('Content-Type', 'application/json');
  }
  const token = session.token();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError('Tidak dapat terhubung ke server. Periksa backend dan konfigurasi CORS.', 0);
  }

  const payload = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (response.status === 401 && !endpoint.includes('/auth/login')) {
    announceExpiredSession();
    throw new ApiError('Sesi berakhir. Silakan login kembali.', 401);
  }
  if (!response.ok) {
    const message = payload?.message || (response.status === 403
      ? 'Akses ditolak. Akun Anda tidak memiliki izin untuk melakukan tindakan ini.'
      : `Permintaan gagal (HTTP ${response.status}).`);
    throw new ApiError(message, response.status, payload?.errors || {});
  }
  return payload;
}

export async function loginRequest(credentials) {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  }).catch(() => { throw new ApiError('Tidak dapat terhubung ke server. Periksa backend dan CORS.', 0); });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(payload.message || 'Login gagal.', response.status, payload.errors || {});
  return payload;
}
