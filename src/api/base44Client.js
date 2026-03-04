// Base44 client - replace with your actual backend URL and app ID
const BASE_URL = import.meta.env.VITE_BASE44_APP_BASE_URL || '';
const APP_ID = import.meta.env.VITE_BASE44_APP_ID || '';

function getToken() {
  return localStorage.getItem('base44_access_token') || '';
}

async function apiRequest(path, options = {}) {
  const url = `${BASE_URL}/api${path}`;
  const headers = {
    'Content-Type': 'application/json',
    'X-App-Id': APP_ID,
    ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
    ...options.headers,
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw { status: res.status, data: err, message: err.message || 'Request failed' };
  }
  return res.json();
}

function makeEntity(name) {
  const path = `/entities/${name}`;
  return {
    list: (sort = '-created_date', limit = 100) =>
      apiRequest(`${path}?sort=${sort}&limit=${limit}`).then(r => r.data || r || []),
    get: (id) => apiRequest(`${path}/${id}`).then(r => r.data || r),
    create: (data) => apiRequest(path, { method: 'POST', body: JSON.stringify(data) }).then(r => r.data || r),
    update: (id, data) => apiRequest(`${path}/${id}`, { method: 'PUT', body: JSON.stringify(data) }).then(r => r.data || r),
    delete: (id) => apiRequest(`${path}/${id}`, { method: 'DELETE' }),
  };
}

export const base44 = {
  entities: {
    Automation: makeEntity('Automation'),
    Campaign: makeEntity('Campaign'),
    Contact: makeEntity('Contact'),
    Funnel: makeEntity('Funnel'),
    Message: makeEntity('Message'),
    Task: makeEntity('Task'),
  },
  auth: {
    me: () => apiRequest('/auth/me'),
    logout: (redirectUrl) => {
      localStorage.removeItem('base44_access_token');
      if (redirectUrl) window.location.href = redirectUrl;
    },
    redirectToLogin: (returnUrl) => {
      window.location.href = `${BASE_URL}/login?return_url=${encodeURIComponent(returnUrl || window.location.href)}`;
    },
  },
  integrations: {
    Core: {
      InvokeLLM: async ({ prompt }) => {
        const res = await apiRequest('/integrations/llm', { method: 'POST', body: JSON.stringify({ prompt }) });
        return res.result || res.content || '';
      },
      UploadFile: async ({ file }) => {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(`${BASE_URL}/api/integrations/upload`, {
          method: 'POST',
          headers: { 'X-App-Id': APP_ID, ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
          body: fd,
        });
        return res.json();
      },
    },
  },
};
