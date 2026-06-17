import { Router, Request, Response } from 'express';
import statsRepository from '../repositories/StatsRepository';

const router = Router();

router.get('/dashboard', (req: Request, res: Response) => {
  try {
    const stats = statsRepository.getDashboardStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

router.get('/reminders', (req: Request, res: Response) => {
  try {
    const reminders = statsRepository.getReminders();
    res.json(reminders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reminders' });
  }
});

router.get('/reports/summary', (req: Request, res: Response) => {
  try {
    const report = statsRepository.getReportSummary();
    res.json(report);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch report summary' });
  }
});

export default router;
