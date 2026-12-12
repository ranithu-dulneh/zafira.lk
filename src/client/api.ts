import type {
  BootstrapData,
  Frontier,
  Inquiry,
  InquiryBranch,
  InquiryStatus,
  Project,
  SaasProduct,
  SiteSettings,
} from './types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers ?? {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function fetchBootstrap(): Promise<BootstrapData> {
  return requestJson<BootstrapData>('/api/bootstrap');
}

export function fetchProjectBySlug(slug: string): Promise<{ project: Project }> {
  return requestJson<{ project: Project }>(`/api/projects/${encodeURIComponent(slug)}`);
}

export function submitInquiry(payload: {
  branch: InquiryBranch;
  name: string;
  email: string;
  company?: string;
  subject?: string;
  message: string;
}): Promise<{ ok: boolean; id: number }> {
  return requestJson<{ ok: boolean; id: number }>('/api/inquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

// Admin Auth
export function checkAdminSession(): Promise<{ authenticated: boolean }> {
  return requestJson<{ authenticated: boolean }>('/api/admin/me');
}

export function loginAdmin(password: string): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>('/api/admin/login', {
    method: 'POST',
    body: JSON.stringify({ password }),
  });
}

export function logoutAdmin(): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>('/api/admin/logout', {
    method: 'POST',
  });
}

// Admin Frontiers
export function fetchAdminFrontiers(): Promise<{ frontiers: Frontier[] }> {
  return requestJson<{ frontiers: Frontier[] }>('/api/admin/frontiers');
}

export function createFrontier(payload: Partial<Frontier>): Promise<{ frontier: Frontier }> {
  return requestJson<{ frontier: Frontier }>('/api/admin/frontiers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFrontier(id: number, payload: Partial<Frontier>): Promise<{ frontier: Frontier }> {
  return requestJson<{ frontier: Frontier }>(`/api/admin/frontiers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteFrontier(id: number): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/frontiers/${id}`, {
    method: 'DELETE',
  });
}

// Admin Projects
export function fetchAdminProjects(): Promise<{ projects: Project[] }> {
  return requestJson<{ projects: Project[] }>('/api/admin/projects');
}

export function createProject(payload: Partial<Project>): Promise<{ project: Project }> {
  return requestJson<{ project: Project }>('/api/admin/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateProject(id: number, payload: Partial<Project>): Promise<{ project: Project }> {
  return requestJson<{ project: Project }>(`/api/admin/projects/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteProject(id: number): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/projects/${id}`, {
    method: 'DELETE',
  });
}

// Admin SaaS
export function fetchAdminSaas(): Promise<{ saasProducts: SaasProduct[] }> {
  return requestJson<{ saasProducts: SaasProduct[] }>('/api/admin/saas');
}

export function createSaasProduct(payload: Partial<SaasProduct>): Promise<{ saasProduct: SaasProduct }> {
  return requestJson<{ saasProduct: SaasProduct }>('/api/admin/saas', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateSaasProduct(id: number, payload: Partial<SaasProduct>): Promise<{ saasProduct: SaasProduct }> {
  return requestJson<{ saasProduct: SaasProduct }>(`/api/admin/saas/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteSaasProduct(id: number): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/saas/${id}`, {
    method: 'DELETE',
  });
}

// Admin Inquiries
export function fetchAdminInquiries(): Promise<{ inquiries: Inquiry[] }> {
  return requestJson<{ inquiries: Inquiry[] }>('/api/admin/inquiries');
}

export function updateInquiryStatus(id: number, status: InquiryStatus): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function deleteInquiry(id: number): Promise<{ ok: boolean }> {
  return requestJson<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
    method: 'DELETE',
  });
}

// Admin Settings
export function fetchAdminSettings(): Promise<{ settings: SiteSettings }> {
  return requestJson<{ settings: SiteSettings }>('/api/admin/settings');
}

export function updateAdminSettings(payload: Partial<SiteSettings>): Promise<{ settings: SiteSettings }> {
  return requestJson<{ settings: SiteSettings }>('/api/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

// Admin Media Upload
export function uploadAdminMedia(file: File): Promise<{ id: string; url: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return requestJson<{ id: string; url: string }>('/api/admin/media', {
    method: 'POST',
    body: formData,
  });
}
