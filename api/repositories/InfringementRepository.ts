import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveData } from '../db';
import type { Infringement, InfringementInput } from '../../shared/types';

export class InfringementRepository {
  private getIpName(ipId: string, ipType: string): string | undefined {
    const db = getDatabase();
    if (ipType === 'trademark') {
      return db.trademarks.find(t => t.id === ipId)?.name;
    } else {
      return db.patents.find(p => p.id === ipId)?.name;
    }
  }

  findAll(): Infringement[] {
    const db = getDatabase();
    return [...db.infringements].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).map(inf => ({
      ...inf,
      ipName: this.getIpName(inf.ipId, inf.ipType),
    }));
  }

  findById(id: string): Infringement | null {
    const db = getDatabase();
    const inf = db.infringements.find(i => i.id === id);
    if (!inf) return null;
    return {
      ...inf,
      ipName: this.getIpName(inf.ipId, inf.ipType),
    };
  }

  create(input: InfringementInput): Infringement {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const infringement: Infringement = {
      id,
      ...input,
      ipName: this.getIpName(input.ipId, input.ipType),
      createdAt: now,
    };
    db.infringements.push(infringement);
    saveData();
    return infringement;
  }

  update(id: string, input: Partial<InfringementInput>): Infringement | null {
    const db = getDatabase();
    const index = db.infringements.findIndex(i => i.id === id);
    if (index === -1) return null;
    
    db.infringements[index] = {
      ...db.infringements[index],
      ...input,
    };
    saveData();
    return this.findById(id);
  }

  delete(id: string): boolean {
    const db = getDatabase();
    const initialLength = db.infringements.length;
    db.infringements = db.infringements.filter(i => i.id !== id);
    if (db.infringements.length !== initialLength) {
      saveData();
      return true;
    }
    return false;
  }

  countByStatus(status: string): number {
    const db = getDatabase();
    return db.infringements.filter(i => i.status === status).length;
  }

  countOpen(): number {
    const db = getDatabase();
    return db.infringements.filter(i => 
      ['investigating', 'letter_sent', 'litigation'].includes(i.status)
    ).length;
  }
}

export default new InfringementRepository();
