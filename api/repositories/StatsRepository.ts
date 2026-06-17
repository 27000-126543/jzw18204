import { getDatabase } from '../db';
import type { DashboardStats, Reminder } from '../../shared/types';
import trademarkRepository from './TrademarkRepository';
import patentRepository from './PatentRepository';
import licenseRepository from './LicenseRepository';
import infringementRepository from './InfringementRepository';
import applicationRepository from './ApplicationRepository';

const statusLabels: Record<string, string> = {
  granted: '已授权',
  pending: '申请中',
  expired: '已过期',
  abandoned: '已放弃',
};

const patentTypeLabels: Record<string, string> = {
  invention: '发明专利',
  utility: '实用新型',
  design: '外观设计',
};

export class StatsRepository {
  getDashboardStats(): DashboardStats {
    const db = getDatabase();

    const trademarksByClass: { name: string; value: number }[] = [];
    const classCount: Record<string, number> = {};
    for (const tm of db.trademarks) {
      if (!classCount[tm.category]) classCount[tm.category] = 0;
      classCount[tm.category]++;
    }
    for (const [name, value] of Object.entries(classCount)) {
      trademarksByClass.push({ name, value });
    }
    trademarksByClass.sort((a, b) => b.value - a.value);

    const patentsByType: { name: string; value: number }[] = [];
    const typeCount: Record<string, number> = { invention: 0, utility: 0, design: 0 };
    for (const p of db.patents) {
      typeCount[p.patentType]++;
    }
    for (const [type, value] of Object.entries(typeCount)) {
      patentsByType.push({ name: patentTypeLabels[type] || type, value });
    }

    const statusDistribution: { name: string; value: number }[] = [];
    const statusCount: Record<string, number> = {};
    for (const tm of db.trademarks) {
      if (!statusCount[tm.status]) statusCount[tm.status] = 0;
      statusCount[tm.status]++;
    }
    for (const p of db.patents) {
      if (!statusCount[p.status]) statusCount[p.status] = 0;
      statusCount[p.status]++;
    }
    for (const [status, value] of Object.entries(statusCount)) {
      statusDistribution.push({ name: statusLabels[status] || status, value });
    }

    const monthlyApplications: { month: string; trademarks: number; patents: number }[] = [];
    const monthData: Record<string, { trademarks: number; patents: number }> = {};
    
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    
    for (const tm of db.trademarks) {
      const appDate = new Date(tm.applicationDate);
      if (appDate >= oneYearAgo) {
        const month = tm.applicationDate.substring(0, 7);
        if (!monthData[month]) monthData[month] = { trademarks: 0, patents: 0 };
        monthData[month].trademarks++;
      }
    }
    for (const p of db.patents) {
      const appDate = new Date(p.applicationDate);
      if (appDate >= oneYearAgo) {
        const month = p.applicationDate.substring(0, 7);
        if (!monthData[month]) monthData[month] = { trademarks: 0, patents: 0 };
        monthData[month].patents++;
      }
    }
    
    for (const [month, counts] of Object.entries(monthData)) {
      monthlyApplications.push({ month, ...counts });
    }
    monthlyApplications.sort((a, b) => a.month.localeCompare(b.month));

    const reminders = this.getReminders();
    const urgentReminders = reminders.filter(r => r.level === 'urgent').length;
    const warningReminders = reminders.filter(r => r.level === 'warning').length;

    return {
      totalTrademarks: trademarkRepository.count(),
      totalPatents: patentRepository.count(),
      activeLicenses: licenseRepository.countByStatus('active'),
      pendingApplications: applicationRepository.countByStatus('examining') + 
                          applicationRepository.countByStatus('publication') +
                          applicationRepository.countByStatus('accepted'),
      openInfringements: infringementRepository.countOpen(),
      urgentReminders,
      warningReminders,
      trademarksByClass: trademarksByClass.slice(0, 5),
      patentsByType,
      statusDistribution,
      monthlyApplications,
    };
  }

  getReminders(): Reminder[] {
    const reminders: Reminder[] = [];
    const today = new Date();

    const expiringTrademarks = trademarkRepository.findExpiringSoon(90);
    for (const tm of expiringTrademarks) {
      const expiryDate = new Date(tm.expiryDate);
      const daysRemaining = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      reminders.push({
        id: `tm-${tm.id}`,
        ipId: tm.id,
        ipType: 'trademark',
        ipName: tm.name,
        expiryDate: tm.expiryDate,
        daysRemaining,
        level: daysRemaining <= 30 ? 'urgent' : 'warning',
        type: 'expiry',
      });
    }

    const expiringPatents = patentRepository.findExpiringSoon(90);
    for (const p of expiringPatents) {
      const expiryDate = new Date(p.expiryDate);
      const daysRemaining = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      reminders.push({
        id: `pt-${p.id}`,
        ipId: p.id,
        ipType: 'patent',
        ipName: p.name,
        expiryDate: p.expiryDate,
        daysRemaining,
        level: daysRemaining <= 30 ? 'urgent' : 'warning',
        type: 'expiry',
      });
    }

    const expiringLicenses = licenseRepository.findExpiringSoon(90);
    for (const lic of expiringLicenses) {
      const endDate = new Date(lic.endDate);
      const daysRemaining = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      reminders.push({
        id: `lic-${lic.id}`,
        ipId: lic.trademarkId,
        ipType: 'trademark',
        ipName: `${lic.trademarkName} - ${lic.partnerName}`,
        expiryDate: lic.endDate,
        daysRemaining,
        level: daysRemaining <= 30 ? 'urgent' : 'warning',
        type: 'license_renewal',
        relatedId: lic.id,
      });
    }

    return reminders.sort((a, b) => a.daysRemaining - b.daysRemaining);
  }

  getReportSummary() {
    const db = getDatabase();
    const trademarks = trademarkRepository.findAll();
    const patents = patentRepository.findAll();
    const licenses = licenseRepository.findAll();
    const infringements = infringementRepository.findAll();

    const regionStats: Record<string, { trademarks: number; patents: number }> = {};
    for (const tm of trademarks) {
      if (!regionStats[tm.region]) regionStats[tm.region] = { trademarks: 0, patents: 0 };
      regionStats[tm.region].trademarks++;
    }
    for (const p of patents) {
      if (!regionStats[p.region]) regionStats[p.region] = { trademarks: 0, patents: 0 };
      regionStats[p.region].patents++;
    }

    const yearStats: Record<string, { trademarks: number; patents: number }> = {};
    for (const tm of trademarks) {
      const year = tm.applicationDate.substring(0, 4);
      if (!yearStats[year]) yearStats[year] = { trademarks: 0, patents: 0 };
      yearStats[year].trademarks++;
    }
    for (const p of patents) {
      const year = p.applicationDate.substring(0, 4);
      if (!yearStats[year]) yearStats[year] = { trademarks: 0, patents: 0 };
      yearStats[year].patents++;
    }

    return {
      totalAssets: trademarks.length + patents.length,
      trademarks: trademarks.length,
      patents: patents.length,
      activeLicenses: licenses.filter(l => l.status === 'active').length,
      pendingRenewal: licenses.filter(l => l.status === 'pending_renewal').length,
      openInfringements: infringements.filter(i => ['investigating', 'letter_sent', 'litigation'].includes(i.status)).length,
      closedInfringements: infringements.filter(i => ['settled', 'closed'].includes(i.status)).length,
      regionDistribution: Object.entries(regionStats).map(([region, counts]) => ({
        region,
        ...counts,
        total: counts.trademarks + counts.patents,
      })),
      yearlyTrend: Object.entries(yearStats).map(([year, counts]) => ({
        year,
        ...counts,
        total: counts.trademarks + counts.patents,
      })).sort((a, b) => a.year.localeCompare(b.year)),
    };
  }
}

export default new StatsRepository();
