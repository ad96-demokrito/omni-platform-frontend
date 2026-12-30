import React from 'react';
import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Badge } from './Badge';
import { HealthTone, humanizeEnum, phoneStatusTone, qualityTone } from '../../lib/whatsapp-health';

const TONE_TO_VARIANT: Record<HealthTone, 'success' | 'warning' | 'danger' | 'secondary'> = {
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  neutral: 'secondary',
};

const DOT_CLASS: Record<HealthTone, string> = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  danger: 'bg-rose-500',
  neutral: 'bg-gray-400',
};

interface QualityBadgeProps {
  /** GREEN | YELLOW | RED | UNKNOWN | NA. Anything else renders neutral grey. */
  rating?: string | null;
  /** Text before the value, e.g. "Quality". Leave out to show the value alone. */
  label?: string;
  className?: string;
}

/** A coloured dot and the rating. Used for number quality ratings and template quality scores. */
export const QualityBadge: React.FC<QualityBadgeProps> = ({ rating, label, className }) => {
  const tone = qualityTone(rating);
  const value = rating ? rating.toUpperCase() : 'UNKNOWN';
  return (
    <Badge variant={TONE_TO_VARIANT[tone]} size="sm" className={cn('font-semibold', className)}>
      <span className={cn('w-1.5 h-1.5 rounded-full', DOT_CLASS[tone])} aria-hidden="true" />
      {label ? `${label}: ${value}` : value}
    </Badge>
  );
};

interface PhoneStatusBadgeProps {
  status?: string | null;
  className?: string;
}

/** Whether the number can send: CONNECTED is green, FLAGGED / RESTRICTED / BANNED / ... red. */
export const PhoneStatusBadge: React.FC<PhoneStatusBadgeProps> = ({ status, className }) => {
  if (!status) return null;
  const tone = phoneStatusTone(status);
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'warning' ? Clock : XCircle;
  return (
    <Badge variant={TONE_TO_VARIANT[tone]} size="sm" className={cn('font-semibold', className)}>
      <Icon className="w-2.5 h-2.5" aria-hidden="true" />
      Status: {humanizeEnum(status)}
    </Badge>
  );
};

interface NameStatusBadgeProps {
  status?: string | null;
  className?: string;
}

/** Display-name review: approved is green, pending review amber, anything else red. */
export const NameStatusBadge: React.FC<NameStatusBadgeProps> = ({ status, className }) => {
  if (!status) return null;
  const value = status.toUpperCase();
  const tone: HealthTone =
    value === 'APPROVED' || value === 'AVAILABLE_WITHOUT_REVIEW'
      ? 'success'
      : value === 'PENDING_REVIEW'
        ? 'warning'
        : 'danger';
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'warning' ? Clock : XCircle;
  return (
    <Badge variant={TONE_TO_VARIANT[tone]} size="sm" className={cn('font-semibold', className)}>
      <Icon className="w-2.5 h-2.5" aria-hidden="true" />
      Name: {status}
    </Badge>
  );
};
