import { create } from 'zustand';
import type { Trademark, Patent, Application, License, Infringement, Reminder, DashboardStats } from '../../shared/types';
import { api } from '../services/api';

interface AppState {
  trademarks: Trademark[];
  patents: Patent[];
  applications: Application[];
  licenses: License[];
  infringements: Infringement[];
  reminders: Reminder[];
  dashboardStats: DashboardStats | null;
  loading: boolean;
  error: string | null;

  loadAllData: () => Promise<void>;
  loadTrademarks: () => Promise<void>;
  loadPatents: () => Promise<void>;
  loadApplications: () => Promise<void>;
  loadLicenses: () => Promise<void>;
  loadInfringements: () => Promise<void>;
  loadReminders: () => Promise<void>;
  loadDashboardStats: () => Promise<void>;

  setError: (error: string | null) => void;
  clearError: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  trademarks: [],
  patents: [],
  applications: [],
  licenses: [],
  infringements: [],
  reminders: [],
  dashboardStats: null,
  loading: false,
  error: null,

  loadAllData: async () => {
    set({ loading: true, error: null });
    try {
      const [trademarks, patents, applications, licenses, infringements, reminders, stats] = await Promise.all([
        api.trademarks.getAll(),
        api.patents.getAll(),
        api.applications.getAll(),
        api.licenses.getAll(),
        api.infringements.getAll(),
        api.stats.getReminders(),
        api.stats.getDashboard(),
      ]);
      set({ trademarks, patents, applications, licenses, infringements, reminders, dashboardStats: stats });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load data' });
    } finally {
      set({ loading: false });
    }
  },

  loadTrademarks: async () => {
    set({ loading: true });
    try {
      const trademarks = await api.trademarks.getAll();
      set({ trademarks });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load trademarks' });
    } finally {
      set({ loading: false });
    }
  },

  loadPatents: async () => {
    set({ loading: true });
    try {
      const patents = await api.patents.getAll();
      set({ patents });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load patents' });
    } finally {
      set({ loading: false });
    }
  },

  loadApplications: async () => {
    set({ loading: true });
    try {
      const applications = await api.applications.getAll();
      set({ applications });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load applications' });
    } finally {
      set({ loading: false });
    }
  },

  loadLicenses: async () => {
    set({ loading: true });
    try {
      const licenses = await api.licenses.getAll();
      set({ licenses });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load licenses' });
    } finally {
      set({ loading: false });
    }
  },

  loadInfringements: async () => {
    set({ loading: true });
    try {
      const infringements = await api.infringements.getAll();
      set({ infringements });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load infringements' });
    } finally {
      set({ loading: false });
    }
  },

  loadReminders: async () => {
    try {
      const reminders = await api.stats.getReminders();
      set({ reminders });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load reminders' });
    }
  },

  loadDashboardStats: async () => {
    set({ loading: true });
    try {
      const dashboardStats = await api.stats.getDashboard();
      set({ dashboardStats });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load dashboard stats' });
    } finally {
      set({ loading: false });
    }
  },

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));

export default useAppStore;
