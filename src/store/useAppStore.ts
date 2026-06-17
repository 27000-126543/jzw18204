import { create } from 'zustand';
import type { Trademark, Patent, Application, License, Infringement, Reminder, DashboardStats, HandledReminder, SnoozedReminder } from '../../shared/types';
import { api } from '../services/api';

interface AppState {
  trademarks: Trademark[];
  patents: Patent[];
  applications: Application[];
  licenses: License[];
  infringements: Infringement[];
  reminders: Reminder[];
  handledReminders: HandledReminder[];
  snoozedReminders: SnoozedReminder[];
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
  loadHandledReminders: () => Promise<void>;
  loadSnoozedReminders: () => Promise<void>;
  loadDashboardStats: () => Promise<void>;

  markReminderHandled: (id: string, ipId: string, ipType: 'trademark' | 'patent', note?: string) => Promise<void>;
  markReminderSnoozed: (id: string, ipId: string, ipType: 'trademark' | 'patent', days?: number) => Promise<void>;
  unmarkReminderHandled: (id: string) => Promise<void>;
  unmarkReminderSnoozed: (id: string) => Promise<void>;

  isReminderHandled: (reminderId: string) => boolean;
  isReminderSnoozed: (reminderId: string) => boolean;
  isIpReminderHandled: (ipId: string, ipType: 'trademark' | 'patent') => boolean;
  isIpReminderSnoozed: (ipId: string, ipType: 'trademark' | 'patent') => boolean;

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
  handledReminders: [],
  snoozedReminders: [],
  dashboardStats: null,
  loading: false,
  error: null,

  loadAllData: async () => {
    set({ loading: true, error: null });
    try {
      const [trademarks, patents, applications, licenses, infringements, reminders, handledReminders, snoozedReminders, stats] = await Promise.all([
        api.trademarks.getAll(),
        api.patents.getAll(),
        api.applications.getAll(),
        api.licenses.getAll(),
        api.infringements.getAll(),
        api.stats.getReminders(),
        api.reminders.getHandled(),
        api.reminders.getSnoozed(),
        api.stats.getDashboard(),
      ]);
      set({ trademarks, patents, applications, licenses, infringements, reminders, handledReminders, snoozedReminders, dashboardStats: stats });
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

  loadHandledReminders: async () => {
    try {
      const handledReminders = await api.reminders.getHandled();
      set({ handledReminders });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load handled reminders' });
    }
  },

  loadSnoozedReminders: async () => {
    try {
      const snoozedReminders = await api.reminders.getSnoozed();
      set({ snoozedReminders });
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to load snoozed reminders' });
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

  markReminderHandled: async (id: string, ipId: string, ipType: 'trademark' | 'patent', note?: string) => {
    try {
      await api.reminders.markHandled(id, ipId, ipType, note);
      await Promise.all([
        get().loadHandledReminders(),
        get().loadDashboardStats(),
      ]);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to mark reminder as handled' });
    }
  },

  markReminderSnoozed: async (id: string, ipId: string, ipType: 'trademark' | 'patent', days?: number) => {
    try {
      await api.reminders.markSnoozed(id, ipId, ipType, days);
      await Promise.all([
        get().loadSnoozedReminders(),
        get().loadDashboardStats(),
      ]);
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to snooze reminder' });
    }
  },

  unmarkReminderHandled: async (id: string) => {
    try {
      await api.reminders.unmarkHandled(id);
      await get().loadHandledReminders();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to unmark handled reminder' });
    }
  },

  unmarkReminderSnoozed: async (id: string) => {
    try {
      await api.reminders.unmarkSnoozed(id);
      await get().loadSnoozedReminders();
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to unmark snoozed reminder' });
    }
  },

  isReminderHandled: (reminderId: string) => {
    const { handledReminders } = get();
    return handledReminders.some(r => r.reminderId === reminderId);
  },

  isReminderSnoozed: (reminderId: string) => {
    const { snoozedReminders } = get();
    const now = new Date();
    return snoozedReminders.some(r => r.reminderId === reminderId && new Date(r.snoozeUntil) > now);
  },

  isIpReminderHandled: (ipId: string, ipType: 'trademark' | 'patent') => {
    const { handledReminders } = get();
    return handledReminders.some(r => r.ipId === ipId && r.ipType === ipType);
  },

  isIpReminderSnoozed: (ipId: string, ipType: 'trademark' | 'patent') => {
    const { snoozedReminders } = get();
    const now = new Date();
    return snoozedReminders.some(r => r.ipId === ipId && r.ipType === ipType && new Date(r.snoozeUntil) > now);
  },

  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}));

export default useAppStore;
