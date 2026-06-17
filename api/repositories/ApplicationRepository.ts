import { v4 as uuidv4 } from 'uuid';
import { getDatabase, saveData } from '../db';
import type { Application, ApplicationInput, ApplicationNote } from '../../shared/types';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const attachmentsDir = path.join(__dirname, '..', '..', 'data', 'attachments');

function resolveFileUrl(fileUrl: string): string {
  if (!fileUrl) return fileUrl;
  
  if (fileUrl.startsWith('http://') || fileUrl.startsWith('https://')) {
    return fileUrl;
  }
  
  if (fileUrl.startsWith('/api/attachments/files/')) {
    return fileUrl;
  }
  
  const basename = path.basename(fileUrl);
  const filePath = path.join(attachmentsDir, basename);
  
  if (fs.existsSync(filePath)) {
    return `/api/attachments/files/${basename}`;
  }
  
  return fileUrl;
}

export class ApplicationRepository {
  findAll(): Application[] {
    const db = getDatabase();
    return [...db.applications].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ).map(app => ({
      ...app,
      notes: db.applicationNotes[app.id] || [],
    }));
  }

  findById(id: string): Application | null {
    const db = getDatabase();
    const app = db.applications.find(a => a.id === id);
    if (!app) return null;
    return {
      ...app,
      notes: db.applicationNotes[app.id] || [],
    };
  }

  findByIpId(ipId: string, ipType: string): Application[] {
    const db = getDatabase();
    return db.applications
      .filter(a => a.ipId === ipId && a.ipType === ipType)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .map(app => ({
        ...app,
        notes: db.applicationNotes[app.id] || [],
      }));
  }

  create(input: ApplicationInput): Application {
    const db = getDatabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const application: Application = {
      id,
      ...input,
      notes: [],
      createdAt: now,
    };
    db.applications.push(application);
    db.applicationNotes[id] = [];
    saveData();
    return application;
  }

  update(id: string, input: Partial<ApplicationInput>): Application | null {
    const db = getDatabase();
    const index = db.applications.findIndex(a => a.id === id);
    if (index === -1) return null;
    
    db.applications[index] = {
      ...db.applications[index],
      ...input,
    };
    saveData();
    return this.findById(id);
  }

  delete(id: string): boolean {
    const db = getDatabase();
    const initialLength = db.applications.length;
    db.applications = db.applications.filter(a => a.id !== id);
    delete db.applicationNotes[id];
    if (db.applications.length !== initialLength) {
      saveData();
      return true;
    }
    return false;
  }

  addNote(applicationId: string, content: string, fileUrl?: string, date?: string): ApplicationNote {
    const db = getDatabase();
    const id = uuidv4();
    const noteDate = date || new Date().toISOString().split('T')[0];
    const resolvedFileUrl = fileUrl ? resolveFileUrl(fileUrl) : undefined;
    const note: ApplicationNote = { id, date: noteDate, content, fileUrl: resolvedFileUrl };
    
    if (!db.applicationNotes[applicationId]) {
      db.applicationNotes[applicationId] = [];
    }
    db.applicationNotes[applicationId].unshift(note);
    saveData();
    return note;
  }

  getNotes(applicationId: string): ApplicationNote[] {
    const db = getDatabase();
    return db.applicationNotes[applicationId] || [];
  }

  countByStatus(status: string): number {
    const db = getDatabase();
    return db.applications.filter(a => a.status === status).length;
  }
}

export default new ApplicationRepository();
