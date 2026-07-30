const API_BASE = 'http://10.61.52.126:8080';
const ROOT_BASE = 'http://10.61.52.126:8080';

async function apiFetch(url: string, options: RequestInit = {}) {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const text = await response.text();
  let data: any = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || 'Invalid response from server' };
  }

  if (!response.ok) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }

  return data;
}

export const authService = {
  register(email: string, password: string) {
    return apiFetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  login(email: string, password: string) {
    return apiFetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  verifyTwoFactor(email: string, code: string) {
    const url = `${API_BASE}/auth/verify-2fa?email=${email}&code=${code}`;
    return apiFetch(url, { method: 'POST' });
  },

  profile(email: string) {
    const url = `${API_BASE}/auth/profile?email=${encodeURIComponent(email)}`;
    return apiFetch(url, { method: 'GET' });
  },

  setupTwoFactor(email: string) {
    const url = `${ROOT_BASE}/auth/2fa/setup?email=${encodeURIComponent(
      email,
    )}`;
    return apiFetch(url, { method: 'POST' });
  },

  confirmTwoFactor(email: string, code: string, secret?: string) {
    const url = `${API_BASE}/auth/2fa/confirm`;
    return apiFetch(url, {
      method: 'POST',
      body: JSON.stringify({ email, code, secret }),
    });
  },

  disableTwoFactor(email: string) {
    const url = `${API_BASE}/auth/2fa/disable?email=${encodeURIComponent(
      email,
    )}`;
    return apiFetch(url, { method: 'POST' });
  },
};
