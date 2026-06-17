export interface IntellectualProperty {
  id: string;
  applicationNumber: string;
  category: string;
  region: string;
  applicationDate: string;
  grantDate?: string;
  name: string;
  status: 'pending' | 'granted' | 'expired' | 'abandoned';
  expiryDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Trademark extends IntellectualProperty {
  type: 'trademark';
  trademarkClass: string[];
  registrationNumber?: string;
}

export interface Patent extends IntellectualProperty {
  type: 'patent';
  patentType: 'invention' | 'utility' | 'design';
  inventor: string;
  applicant: string;
}

export interface ApplicationNote {
  id: string;
  date: string;
  content: string;
  fileUrl?: string;
}

export interface Application {
  id: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  ipName?: string;
  status: 'submitted' | 'accepted' | 'examining' | 'publication' | 'granted' | 'rejected';
  agency: string;
  notes: ApplicationNote[];
  createdAt: string;
}

export interface License {
  id: string;
  trademarkId: string;
  trademarkName?: string;
  partnerName: string;
  scope: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'pending_renewal';
  createdAt: string;
}

export interface Infringement {
  id: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  ipName?: string;
  description: string;
  foundDate: string;
  infringer: string;
  status: 'investigating' | 'letter_sent' | 'litigation' | 'settled' | 'closed';
  notes: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  ipName: string;
  expiryDate: string;
  daysRemaining: number;
  level: 'warning' | 'urgent';
  type: 'expiry' | 'license_renewal';
  relatedId?: string;
}

export interface HandledReminder {
  id: string;
  reminderId: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  handledAt: string;
  note?: string;
}

export interface SnoozedReminder {
  id: string;
  reminderId: string;
  ipId: string;
  ipType: 'trademark' | 'patent';
  snoozedAt: string;
  snoozeUntil: string;
}

export interface DashboardStats {
  totalTrademarks: number;
  totalPatents: number;
  activeLicenses: number;
  pendingApplications: number;
  openInfringements: number;
  urgentReminders: number;
  warningReminders: number;
  trademarksByClass: { name: string; value: number }[];
  patentsByType: { name: string; value: number }[];
  statusDistribution: { name: string; value: number }[];
  monthlyApplications: { month: string; trademarks: number; patents: number }[];
}

export interface TrademarkInput {
  applicationNumber: string;
  name: string;
  category: string;
  region: string;
  applicationDate: string;
  grantDate?: string;
  status: 'pending' | 'granted' | 'expired' | 'abandoned';
  expiryDate: string;
  trademarkClass: string[];
  registrationNumber?: string;
}

export interface PatentInput {
  applicationNumber: string;
  name: string;
  category: string;
  region: string;
  applicationDate: string;
  grantDate?: string;
  status: 'pending' | 'granted' | 'expired' | 'abandoned';
  expiryDate: string;
  patentType: 'invention' | 'utility' | 'design';
  inventor: string;
  applicant: string;
}

export interface ApplicationInput {
  ipId: string;
  ipType: 'trademark' | 'patent';
  status: 'submitted' | 'accepted' | 'examining' | 'publication' | 'granted' | 'rejected';
  agency: string;
}

export interface LicenseInput {
  trademarkId: string;
  partnerName: string;
  scope: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'expired' | 'pending_renewal';
}

export interface InfringementInput {
  ipId: string;
  ipType: 'trademark' | 'patent';
  description: string;
  foundDate: string;
  infringer: string;
  status: 'investigating' | 'letter_sent' | 'litigation' | 'settled' | 'closed';
  notes: string;
}

export const StatusLabels: Record<string, string> = {
  pending: '申请中',
  granted: '已授权',
  expired: '已过期',
  abandoned: '已放弃',
  submitted: '已提交',
  accepted: '已受理',
  examining: '审查中',
  publication: '公告期',
  rejected: '已驳回',
  active: '有效',
  pending_renewal: '待续约',
  investigating: '调查中',
  letter_sent: '已发函',
  litigation: '已起诉',
  settled: '已和解',
  closed: '已结案',
};

export const PatentTypeLabels: Record<string, string> = {
  invention: '发明专利',
  utility: '实用新型',
  design: '外观设计',
};

export const RegionLabels: Record<string, string> = {
  CN: '中国',
  US: '美国',
  EU: '欧盟',
  JP: '日本',
  KR: '韩国',
  HK: '香港',
  TW: '台湾',
  SG: '新加坡',
  AU: '澳大利亚',
  CA: '加拿大',
  GB: '英国',
  DE: '德国',
  FR: '法国',
  INT: '国际',
};
