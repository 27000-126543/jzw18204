import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveData } from '../db';
import type { Trademark, TrademarkInput } from '../../shared/types';

export class TrademarkRepository {
  findAll(): Trademark[] {
    const db = getDatabase();
    return [...db.trademarks].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  findById(id: string): Trademark | null {
    const db = getDatabase();
    return db.trademarks.find(t => t.id === id) || null;
  }

  findByApplicationNumber(applicationNumber: string): Trademark | null {
    const db = getDatabase();
    return db.trademarks.find(t => t.applicationNumber === applicationNumber) || null;
  }

  create(input: TrademarkInput): Trademark {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const trademark: Trademark = {
      id,
      type: 'trademark',
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    db.trademarks.push(trademark);
    saveData();
    return trademark;
  }

  update(id: string, input: TrademarkInput): Trademark | null {
    const db = getDatabase();
    const index = db.trademarks.findIndex(t => t.id === id);
    if (index === -1) return null;
    
    const now = new Date().toISOString();
    db.trademarks[index] = {
      ...db.trademarks[index],
      ...input,
      updatedAt: now,
    };
    saveData();
    return db.trademarks[index];
  }

  delete(id: string): boolean {
    const db = getDatabase();
    const initialLength = db.trademarks.length;
    db.trademarks = db.trademarks.filter(t => t.id !== id);
    if (db.trademarks.length !== initialLength) {
      saveData();
      return true;
    }
    return false;
  }

  count(): number {
    const db = getDatabase();
    return db.trademarks.length;
  }

  findByStatus(status: string): Trademark[] {
    const db = getDatabase();
    return db.trademarks
      .filter(t => t.status === status)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findExpiringSoon(days: number): Trademark[] {
    const db = getDatabase();
    const today = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);
    
    return db.trademarks
      .filter(t => {
        if (t.status !== 'granted') return false;
        const expiryDate = new Date(t.expiryDate);
        return expiryDate >= today && expiryDate <= cutoffDate;
      })
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  }
}

export default new TrademarkRepository();
