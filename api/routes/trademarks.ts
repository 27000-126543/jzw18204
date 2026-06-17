import { Router, Request, Response } from 'express';
import trademarkRepository from '../repositories/TrademarkRepository';
import type { TrademarkInput } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const trademarks = trademarkRepository.findAll();
    res.json(trademarks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trademarks' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const trademark = trademarkRepository.findById(id);
    if (!trademark) {
      return res.status(404).json({ error: 'Trademark not found' });
    }
    res.json(trademark);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trademark' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const input = req.body as TrademarkInput;
    const existing = trademarkRepository.findByApplicationNumber(input.applicationNumber);
    if (existing) {
      return res.status(400).json({ error: 'Application number already exists' });
    }
    const trademark = trademarkRepository.create(input);
    res.status(201).json(trademark);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create trademark' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = req.body as TrademarkInput;
    const trademark = trademarkRepository.update(id, input);
    if (!trademark) {
      return res.status(404).json({ error: 'Trademark not found' });
    }
    res.json(trademark);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update trademark' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = trademarkRepository.delete(id);
    if (!success) {
      return res.status(404).json({ error: 'Trademark not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete trademark' });
  }
});

export default router;
