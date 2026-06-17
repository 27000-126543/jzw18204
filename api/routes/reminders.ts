import { Router, Request, Response } from 'express';
import reminderRepository from '../repositories/ReminderRepository';

const router = Router();

router.get('/handled', (req: Request, res: Response) => {
  try {
    const handled = reminderRepository.findAllHandled();
    res.json(handled);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch handled reminders' });
  }
});

router.get('/snoozed', (req: Request, res: Response) => {
  try {
    const snoozed = reminderRepository.findAllSnoozed();
    res.json(snoozed);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch snoozed reminders' });
  }
});

router.post('/:id/handle', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ipId, ipType, note } = req.body;
    if (!ipId || !ipType) {
      return res.status(400).json({ error: 'ipId and ipType are required' });
    }
    const handled = reminderRepository.markHandled(id, ipId, ipType as 'trademark' | 'patent', note);
    res.json(handled);
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark reminder as handled' });
  }
});

router.post('/:id/snooze', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { ipId, ipType, days } = req.body;
    if (!ipId || !ipType) {
      return res.status(400).json({ error: 'ipId and ipType are required' });
    }
    const snoozedDays = days || 7;
    const snoozed = reminderRepository.markSnoozed(id, ipId, ipType as 'trademark' | 'patent', snoozedDays);
    res.json(snoozed);
  } catch (error) {
    res.status(500).json({ error: 'Failed to snooze reminder' });
  }
});

router.delete('/:id/handle', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = reminderRepository.unmarkHandled(id);
    res.json({ success });
  } catch (error) {
    res.status(500).json({ error: 'Failed to unmark handled reminder' });
  }
});

router.delete('/:id/snooze', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const success = reminderRepository.unmarkSnoozed(id);
    res.json({ success });
  } catch (error) {
    res.status(500).json({ error: 'Failed to unmark snoozed reminder' });
  }
});

router.get('/status/:ipType/:ipId', (req: Request, res: Response) => {
  try {
    const { ipType, ipId } = req.params;
    const isHandled = reminderRepository.isIpReminderHandled(ipId, ipType);
    const isSnoozed = reminderRepository.isIpReminderSnoozed(ipId, ipType);
    res.json({ isHandled, isSnoozed });
  } catch (error) {
    res.status(500).json({ error: 'Failed to check reminder status' });
  }
});

export default router;
