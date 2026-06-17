import { Router, Request, Response } from 'express';
import licenseRepository from '../repositories/LicenseRepository';
import type { LicenseInput } from '../../shared/types';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  try {
    const licenses = licenseRepository.findAll();
    res.json(licenses);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch licenses' });
  }
});

router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const license = licenseRepository.findById(id);
    if (!license) {
      return res.status(404).json({ error: 'License not found' });
    }
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch license' });
  }
});

router.post('/', (req: Request, res: Response) => {
  try {
    const input = req.body as LicenseInput;
    const license = licenseRepository.create(input);
    res.status(201).json(license);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create license' });
  }
});

router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const input = req.body as Partial<LicenseInput>;
    const license = licenseRepository.update(id, input);
    if (!license) {
      return res.status(404).json({ error: 'License not found' });
    }
    res.json(license);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update license' });
  }
});

router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = licenseRepository.delete(id);
    if (!success) {
      return res.status(404).json({ error: 'License not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete license' });
  }
});

export default router;
