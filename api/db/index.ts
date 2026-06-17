import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Trademark, Patent, Application, ApplicationNote, License, Infringement } from '../../shared/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, '..', '..', 'data');
const dataFile = path.join(dataDir, 'ip-data.json');

interface DatabaseData {
  trademarks: Trademark[];
  patents: Patent[];
  applications: Application[];
  applicationNotes: Record<string, ApplicationNote[]>;
  licenses: License[];
  infringements: Infringement[];
}

let data: DatabaseData = {
  trademarks: [],
  patents: [],
  applications: [],
  applicationNotes: {},
  licenses: [],
  infringements: [],
};

let isInitialized = false;

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

export function loadData(): DatabaseData {
  if (fs.existsSync(dataFile)) {
    try {
      const content = fs.readFileSync(dataFile, 'utf-8');
      return JSON.parse(content);
    } catch (error) {
      console.error('Error loading data file:', error);
    }
  }
  return {
    trademarks: [],
    patents: [],
    applications: [],
    applicationNotes: {},
    licenses: [],
    infringements: [],
  };
}

export function saveData() {
  ensureDataDir();
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2), 'utf-8');
}

export function initDatabase() {
  if (isInitialized) return;
  ensureDataDir();
  data = loadData();
  isInitialized = true;
}

export function getDatabase(): DatabaseData {
  if (!isInitialized) {
    initDatabase();
  }
  return data;
}

export function resetDatabase(newData: DatabaseData) {
  data = newData;
  saveData();
}

export default {
  initDatabase,
  getDatabase,
  saveData,
  resetDatabase,
  loadData,
};
