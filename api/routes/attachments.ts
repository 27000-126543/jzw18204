import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const attachmentsDir = path.join(__dirname, '..', '..', 'data', 'attachments');

if (!fs.existsSync(attachmentsDir)) {
  fs.mkdirSync(attachmentsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, attachmentsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const id = uuidv4();
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
});

const router = Router();

interface AttachmentRecord {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  url: string;
  createdAt: string;
}

const recordsFile = path.join(attachmentsDir, 'records.json');

function loadRecords(): AttachmentRecord[] {
  if (fs.existsSync(recordsFile)) {
    try {
      return JSON.parse(fs.readFileSync(recordsFile, 'utf-8'));
    } catch {
      return [];
    }
  }
  return [];
}

function saveRecords(records: AttachmentRecord[]) {
  fs.writeFileSync(recordsFile, JSON.stringify(records, null, 2), 'utf-8');
}

router.post('/upload', upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const record: AttachmentRecord = {
      id: path.parse(req.file.filename).name,
      originalName: req.file.originalname,
      storedName: req.file.filename,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: `/api/attachments/files/${req.file.filename}`,
      createdAt: new Date().toISOString(),
    };

    const records = loadRecords();
    records.push(record);
    saveRecords(records);

    res.status(201).json({
      id: record.id,
      originalName: record.originalName,
      url: record.url,
      mimeType: record.mimeType,
      size: record.size,
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload file' });
  }
});

router.get('/files/:filename', (req: Request, res: Response) => {
  try {
    const { filename } = req.params;
    const filePath = path.join(attachmentsDir, filename);

    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }

    const records = loadRecords();
    const record = records.find(r => r.storedName === filename);

    if (record) {
      res.setHeader('Content-Disposition', `inline; filename="${encodeURIComponent(record.originalName)}"`);
    }

    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({ error: 'Failed to download file' });
  }
});

router.get('/records', (_req: Request, res: Response) => {
  try {
    const records = loadRecords();
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load records' });
  }
});

router.get('/lookup/:filename', (req: Request, res: Response) => {
  try {
    const { filename } = req.params;
    const records = loadRecords();
    
    let record = records.find(r => r.storedName === filename || r.originalName === filename);
    
    if (!record) {
      const filePath = path.join(attachmentsDir, filename);
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        const id = path.parse(filename).name;
        record = {
          id,
          originalName: filename,
          storedName: filename,
          mimeType: 'application/octet-stream',
          size: stats.size,
          url: `/api/attachments/files/${filename}`,
          createdAt: stats.birthtime.toISOString(),
        };
      }
    }

    if (record) {
      res.json(record);
    } else {
      res.status(404).json({ error: 'File not found' });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to lookup file' });
  }
});

router.get('/resolve/:fileUrl', (req: Request, res: Response) => {
  try {
    const { fileUrl } = req.params;
    const decodedUrl = decodeURIComponent(fileUrl);
    
    if (decodedUrl.startsWith('http://') || decodedUrl.startsWith('https://')) {
      res.json({ type: 'external', url: decodedUrl });
      return;
    }
    
    if (decodedUrl.startsWith('/api/attachments/files/')) {
      const filename = decodedUrl.replace('/api/attachments/files/', '');
      const records = loadRecords();
      const record = records.find(r => r.storedName === filename);
      if (record) {
        res.json({ type: 'system', url: decodedUrl, record });
      } else {
        res.json({ type: 'system', url: decodedUrl });
      }
      return;
    }
    
    const records = loadRecords();
    let record = records.find(r => r.storedName === decodedUrl || r.originalName === decodedUrl);
    
    if (!record) {
      const filePath = path.join(attachmentsDir, decodedUrl);
      if (fs.existsSync(filePath)) {
        const stats = fs.statSync(filePath);
        const id = path.parse(decodedUrl).name;
        record = {
          id,
          originalName: decodedUrl,
          storedName: decodedUrl,
          mimeType: 'application/octet-stream',
          size: stats.size,
          url: `/api/attachments/files/${decodedUrl}`,
          createdAt: stats.birthtime.toISOString(),
        };
      }
    }

    if (record) {
      res.json({ type: 'system', url: record.url, record });
    } else {
      res.json({ type: 'unknown', url: decodedUrl });
    }
  } catch (error) {
    res.status(500).json({ error: 'Failed to resolve file' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const records = loadRecords();
    const index = records.findIndex(r => r.id === id);

    if (index === -1) {
      res.status(404).json({ error: 'Attachment not found' });
      return;
    }

    const record = records[index];
    const filePath = path.join(attachmentsDir, record.storedName);

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    records.splice(index, 1);
    saveRecords(records);

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete attachment' });
  }
});

export default router;
