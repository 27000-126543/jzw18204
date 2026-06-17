import { Router, Request, Response } from 'express';
import infringementRepository from '../repositories/InfringementRepository';
import type { InfringementInput } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const infringements = infringementRepository.findAll();
    res.json(infringements);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch infringements' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const infringement = infringementRepository.findById(id);
    if (!infringement) {
      return res.status(404).json({ error: 'Infringement not found' });
    }
    res.json(infringement);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch infringement' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const input = req.body as InfringementInput;
    const infringement = infringementRepository.create(input);
    res.status(201).json(infringement);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create infringement' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = req.body as Partial<InfringementInput>;
    const infringement = infringementRepository.update(id, input);
    if (!infringement) {
      return res.status(404).json({ error: 'Infringement not found' });
    }
    res.json(infringement);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update infringement' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = infringementRepository.delete(id);
    if (!success) {
      return res.status(404).json({ error: 'Infringement not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete infringement' });
  }
});

export default router;
