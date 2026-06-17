import { StatusLabels, RegionLabels, PatentTypeLabels } from '../../../shared/types';

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const label = StatusLabels[status] || status;
  
  let className = 'badge-secondary';
  if (['granted', 'active', 'settled', 'closed'].includes(status)) {
    className = 'badge-success';
  } else if (['pending', 'examining', 'publication', 'accepted', 'investigating', 'pending_renewal'].includes(status)) {
    className = 'badge-warning';
  } else if (['expired', 'abandoned', 'rejected'].includes(status)) {
    className = 'badge-secondary';
  } else if (['letter_sent', 'litigation'].includes(status)) {
    className = 'badge-danger';
  } else if (['submitted'].includes(status)) {
    className = 'badge-info';
  }

  return <span className={`badge ${className}`}>{label}</span>;
}

interface ReminderBadgeProps {
  level: 'warning' | 'urgent';
  daysRemaining: number;
}

export function ReminderBadge({ level, daysRemaining }: ReminderBadgeProps) {
  return (
    <span
      className={`badge ${level === 'urgent' ? 'badge-danger status-pulse-urgent' : 'badge-warning'}`}
    >
      剩余 {daysRemaining} 天
    </span>
  );
}

interface RegionBadgeProps {
  region: string;
}

export function RegionBadge({ region }: RegionBadgeProps) {
  const label = RegionLabels[region] || region;
  return <span className="badge badge-info">{label}</span>;
}

interface PatentTypeBadgeProps {
  type: string;
}

export function PatentTypeBadge({ type }: PatentTypeBadgeProps) {
  const label = PatentTypeLabels[type] || type;
  return <span className="badge badge-secondary">{label}</span>;
}
