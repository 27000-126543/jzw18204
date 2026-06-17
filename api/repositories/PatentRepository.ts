import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveData } from '../db';
import type { Patent, PatentInput } from '../../shared/types';

export class PatentRepository {
  findAll(): Patent[] {
    const db = getDatabase();
    return [...db.patents].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  findById(id: string): Patent | null {
    const db = getDatabase();
    return db.patents.find(p => p.id === id) || null;
  }

  findByApplicationNumber(applicationNumber: string): Patent | null {
    const db = getDatabase();
    return db.patents.find(p => p.applicationNumber === applicationNumber) || null;
  }

  create(input: PatentInput): Patent {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const patent: Patent = {
      id,
      type: 'patent',
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    db.patents.push(patent);
    saveData();
    return patent;
  }

  update(id: string, input: PatentInput): Patent | null {
    const db = getDatabase();
    const index = db.patents.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    const now = new Date().toISOString();
    db.patents[index] = {
      ...db.patents[index],
      ...input,
      updatedAt: now,
    };
    saveData();
    return db.patents[index];
  }

  delete(id: string): boolean {
    const db = getDatabase();
    const initialLength = db.patents.length;
    db.patents = db.patents.filter(p => p.id !== id);
    if (db.patents.length !== initialLength) {
      saveData();
      return true;
    }
    return false;
  }

  count(): number {
    const db = getDatabase();
    return db.patents.length;
  }

  findByStatus(status: string): Patent[] {
    const db = getDatabase();
    return db.patents
      .filter(p => p.status === status)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findExpiringSoon(days: number): Patent[] {
    const db = getDatabase();
    const today = new Date();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);
    
    return db.patents
      .filter(p => {
        if (p.status !== 'granted') return false;
        const expiryDate = new Date(p.expiryDate);
        return expiryDate >= today && expiryDate <= cutoffDate;
      })
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  }
}

export default new PatentRepository();
