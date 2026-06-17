import type {
  Trademark,
  Patent,
  Application,
  License,
  Infringement,
  Reminder,
  DashboardStats,
  TrademarkInput,
  PatentInput,
  ApplicationInput,
  LicenseInput,
  InfringementInput,
  HandledReminder,
  SnoozedReminder,
} from '../../shared/types';

const API_BASE = '/api';

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(API_BASE + url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || 'Request failed');
  }

  return response.json();
}

export const api = {
  trademarks: {
    getAll: () => request<Trademark[]>('/trademarks'),
    getById: (id: string) => request<Trademark>(`/trademarks/${id}`),
    create: (data: TrademarkInput) => request<Trademark>('/trademarks', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: TrademarkInput) => request<Trademark>(`/trademarks/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/trademarks/${id}`, { method: 'DELETE' }),
  },

  patents: {
    getAll: () => request<Patent[]>('/patents'),
    getById: (id: string) => request<Patent>(`/patents/${id}`),
    create: (data: PatentInput) => request<Patent>('/patents', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: PatentInput) => request<Patent>(`/patents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/patents/${id}`, { method: 'DELETE' }),
  },

  applications: {
    getAll: () => request<Application[]>('/applications'),
    getById: (id: string) => request<Application>(`/applications/${id}`),
    create: (data: ApplicationInput) => request<Application>('/applications', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<ApplicationInput>) => request<Application>(`/applications/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/applications/${id}`, { method: 'DELETE' }),
    addNote: (id: string, content: string, fileUrl?: string, date?: string) =>
      request(`/applications/${id}/notes`, { method: 'POST', body: JSON.stringify({ content, fileUrl, date }) }),
  },

  licenses: {
    getAll: () => request<License[]>('/licenses'),
    getById: (id: string) => request<License>(`/licenses/${id}`),
    create: (data: LicenseInput) => request<License>('/licenses', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<LicenseInput>) => request<License>(`/licenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/licenses/${id}`, { method: 'DELETE' }),
  },

  infringements: {
    getAll: () => request<Infringement[]>('/infringements'),
    getById: (id: string) => request<Infringement>(`/infringements/${id}`),
    create: (data: InfringementInput) => request<Infringement>('/infringements', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: Partial<InfringementInput>) => request<Infringement>(`/infringements/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (id: string) => request<{ success: boolean }>(`/infringements/${id}`, { method: 'DELETE' }),
  },

  stats: {
    getDashboard: () => request<DashboardStats>('/stats/dashboard'),
    getReminders: () => request<Reminder[]>('/stats/reminders'),
    getReportSummary: () => request('/stats/reports/summary'),
  },

  attachments: {
    upload: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const response = await fetch('/api/attachments/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: 'Upload failed' }));
        throw new Error(error.error || 'Upload failed');
      }
      return response.json();
    },
    getFileUrl: (url: string) => url.startsWith('http') ? url : `/api${url.startsWith('/') ? '' : '/'}${url}`,
  },

  reminders: {
    getHandled: () => request<HandledReminder[]>('/reminders/handled'),
    getSnoozed: () => request<SnoozedReminder[]>('/reminders/snoozed'),
    markHandled: (id: string, ipId: string, ipType: 'trademark' | 'patent', note?: string) =>
      request<HandledReminder>(`/reminders/${id}/handle`, { method: 'POST', body: JSON.stringify({ ipId, ipType, note }) }),
    markSnoozed: (id: string, ipId: string, ipType: 'trademark' | 'patent', days?: number) =>
      request<SnoozedReminder>(`/reminders/${id}/snooze`, { method: 'POST', body: JSON.stringify({ ipId, ipType, days }) }),
    unmarkHandled: (id: string) => request<{ success: boolean }>(`/reminders/${id}/handle`, { method: 'DELETE' }),
    unmarkSnoozed: (id: string) => request<{ success: boolean }>(`/reminders/${id}/snooze`, { method: 'DELETE' }),
    getStatus: (ipType: 'trademark' | 'patent', ipId: string) =>
      request<{ isHandled: boolean; isSnoozed: boolean }>(`/reminders/status/${ipType}/${ipId}`),
  },
};

export default api;
