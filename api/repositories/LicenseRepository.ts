import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveData } from '../db';
import type { License, LicenseInput } from '../../shared/types';

export class LicenseRepository {
  findAll(): License[] {
    const db = getDatabase();
    return [...db.licenses].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).map(lic => ({
      ...lic,
      trademarkName: db.trademarks.find(t => t.id === lic.trademarkId)?.name,
    }));
  }

  findById(id: string): License | null {
    const db = getDatabase();
    const lic = db.licenses.find(l => l.id === id);
    if (!lic) return null;
    return {
      ...lic,
      trademarkName: db.trademarks.find(t => t.id === lic.trademarkId)?.name,
    };
  }

  findByTrademarkId(trademarkId: string): License[] {
    const db = getDatabase();
    return db.licenses
      .filter(l => l.trademarkId === trademarkId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(lic => ({
        ...lic,
        trademarkName: db.trademarks.find(t => t.id === lic.trademarkId)?.name,
      }));
  }

  create(input: LicenseInput): License {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const license: License = {
      id,
      ...input,
      trademarkName: db.trademarks.find(t => t.id === input.trademarkId)?.name,
      createdAt: now,
    };
    db.licenses.push(license);
    saveData();
    return license;
  }

  update(id: string, input: Partial<LicenseInput>): License | null {
    const db = getDatabase();
    const index = db.licenses.findIndex(l => l.id === id);
    if (index === -1) return null;
    
    db.licenses[index] = {
      ...db.licenses[index],
      ...input,
    };
    saveData();
    return this.findById(id);
  }

  delete(id: string): boolean {
    const db = getDatabase();
    const initialLength = db.licenses.length;
    db.licenses = db.licenses.filter(l => l.id !== id);
    if (db.licenses.length !== initialLength) {
      saveData();
      return true;
    }
    return false;
  }

  countByStatus(status: string): number {
    const db = getDatabase();
    return db.licenses.filter(l => l.status === status).length;
  }

  findExpiringSoon(days: number): License[] {
    const db = getDatabase();
    const today = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);
    
    return db.licenses
      .filter(l => {
        if (l.status !== 'active') return false;
        const endDate = new Date(l.endDate);
        return endDate >= today && endDate <= cutoffDate;
      })
      .sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime())
      .map(lic => ({
        ...lic,
        trademarkName: db.trademarks.find(t => t.id === lic.trademarkId)?.name,
      }));
  }
}

export default new LicenseRepository();
