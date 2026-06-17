import { getDatabase, saveData } from '../db';
import type { HandledReminder, SnoozedReminder } from '../../shared/types';
import { randomUUID } from 'crypto';

export class ReminderRepository {
  findAllHandled(): HandledReminder[] {
    const db = getDatabase();
    return db.handledReminders;
  }

  findAllSnoozed(): SnoozedReminder[] {
    const db = getDatabase();
    const now = new Date();
    return db.snoozedReminders.filter(r => new Date(r.snoozeUntil) > now);
  }

  isHandled(reminderId: string): boolean {
    const db = getDatabase();
    return db.handledReminders.some(r => r.reminderId === reminderId);
  }

  isSnoozed(reminderId: string): boolean {
    const db = getDatabase();
    const now = new Date();
    return db.snoozedReminders.some(r => r.reminderId === reminderId && new Date(r.snoozeUntil) > now);
  }

  isIpReminderHandled(ipId: string, ipType: string): boolean {
    const db = getDatabase();
    return db.handledReminders.some(r => r.ipId === ipId && r.ipType === ipType);
  }

  isIpReminderSnoozed(ipId: string, ipType: string): boolean {
    const db = getDatabase();
    const now = new Date();
    return db.snoozedReminders.some(r => r.ipId === ipId && r.ipType === ipType && new Date(r.snoozeUntil) > now);
  }

  markHandled(reminderId: string, ipId: string, ipType: 'trademark' | 'patent', note?: string): HandledReminder {
    const db = getDatabase();
    const existing = db.handledReminders.find(r => r.reminderId === reminderId);
    if (existing) return existing;

    const handled: HandledReminder = {
      id: randomUUID(),
      reminderId,
      ipId,
      ipType,
      handledAt: new Date().toISOString(),
      note,
    };
    db.handledReminders.push(handled);
    saveData();
    return handled;
  }

  markSnoozed(reminderId: string, ipId: string, ipType: 'trademark' | 'patent', days: number = 7): SnoozedReminder {
    const db = getDatabase();
    const existing = db.snoozedReminders.find(r => r.reminderId === reminderId);
    const snoozeUntil = new Date();
    snoozeUntil.setDate(snoozeUntil.getDate() + days);

    if (existing) {
      existing.snoozedAt = new Date().toISOString();
      existing.snoozeUntil = snoozeUntil.toISOString();
      saveData();
      return existing;
    }

    const snoozed: SnoozedReminder = {
      id: randomUUID(),
      reminderId,
      ipId,
      ipType,
      snoozedAt: new Date().toISOString(),
      snoozeUntil: snoozeUntil.toISOString(),
    };
    db.snoozedReminders.push(snoozed);
    saveData();
    return snoozed;
  }

  unmarkHandled(reminderId: string): boolean {
    const db = getDatabase();
    const index = db.handledReminders.findIndex(r => r.reminderId === reminderId);
    if (index === -1) return false;
    db.handledReminders.splice(index, 1);
    saveData();
    return true;
  }

  unmarkSnoozed(reminderId: string): boolean {
    const db = getDatabase();
    const index = db.snoozedReminders.findIndex(r => r.reminderId === reminderId);
    if (index === -1) return false;
    db.snoozedReminders.splice(index, 1);
    saveData();
    return true;
  }
}

export default new ReminderRepository();
