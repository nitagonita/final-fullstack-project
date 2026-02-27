const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

function getToken() {
  // opsi 1: token disimpan langsung
  const t1 = localStorage.getItem("token");
  if (t1) return t1;

  // opsi 2: token disimpan dalam object auth
  const raw = localStorage.getItem("auth");
  if (raw) {
    try {
      const obj = JSON.parse(raw);
      if (obj?.token) return obj.token;
    } catch {}
  }

  return null;
}

export async function apiFetch(path, options = {}) {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const msg = data?.message || `Request failed (${res.status})`;
    throw new Error(msg);
  }

  return data;
}
