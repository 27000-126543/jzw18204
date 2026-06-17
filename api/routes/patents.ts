import { Router, Request, Response } from 'express';
import patentRepository from '../repositories/PatentRepository';
import type { PatentInput } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const patents = patentRepository.findAll();
    res.json(patents);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patents' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const patent = patentRepository.findById(id);
    if (!patent) {
      return res.status(404).json({ error: 'Patent not found' });
    }
    res.json(patent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patent' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const input = req.body as PatentInput;
    const existing = patentRepository.findByApplicationNumber(input.applicationNumber);
    if (existing) {
      return res.status(400).json({ error: 'Application number already exists' });
    }
    const patent = patentRepository.create(input);
    res.status(201).json(patent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create patent' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = req.body as PatentInput;
    const patent = patentRepository.update(id, input);
    if (!patent) {
      return res.status(404).json({ error: 'Patent not found' });
    }
    res.json(patent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update patent' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = patentRepository.delete(id);
    if (!success) {
      return res.status(404).json({ error: 'Patent not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete patent' });
  }
});

export default router;
