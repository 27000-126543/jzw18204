import { Router, Request, Response } from 'express';
import applicationRepository from '../repositories/ApplicationRepository';
import type { ApplicationInput } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const applications = applicationRepository.findAll();
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const application = applicationRepository.findById(id);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch application' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const input = req.body as ApplicationInput;
    const application = applicationRepository.create(input);
    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create application' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = req.body as Partial<ApplicationInput>;
    const application = applicationRepository.update(id, input);
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update application' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = applicationRepository.delete(id);
    if (!success) {
      return res.status(404).json({ error: 'Application not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete application' });
  }
});

router.post('/:id/notes', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { content, fileUrl, date } = req.body;
    const note = applicationRepository.addNote(id, content, fileUrl, date);
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add note' });
  }
});

router.get('/:id/notes', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const notes = applicationRepository.getNotes(id);
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notes' });
  }
});

export default router;
