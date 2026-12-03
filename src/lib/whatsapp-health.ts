/**
 * Rules for showing WhatsApp number and template health (plan/024). Values are the enum strings Meta sends and the
 * backend stores (`quality_rating`, `phone_status`, template `quality_score` and `status`).
 */

export type HealthTone = 'success' | 'warning' | 'danger' | 'neutral';

/** GREEN is healthy, YELLOW a warning, RED a problem. UNKNOWN / NA / missing mean "no signal", not "bad". */
export function qualityTone(rating: string | null | undefined): HealthTone {
  switch ((rating ?? '').toUpperCase()) {
    case 'GREEN':
      return 'success';
    case 'YELLOW':
      return 'warning';
    case 'RED':
      return 'danger';
    default:
      return 'neutral';
  }
}

export function qualityNeedsAttention(rating: string | null | undefined): boolean {
  const tone = qualityTone(rating);
  return tone === 'warning' || tone === 'danger';
}

const BAD_PHONE_STATUSES = new Set(['FLAGGED', 'RESTRICTED', 'BANNED', 'RATE_LIMITED', 'DISCONNECTED', 'DELETED']);
const PENDING_PHONE_STATUSES = new Set(['PENDING', 'UNVERIFIED', 'MIGRATED']);

export function phoneStatusTone(status: string | null | undefined): HealthTone {
  const value = (status ?? '').toUpperCase();
  if (value === 'CONNECTED') return 'success';
  if (BAD_PHONE_STATUSES.has(value)) return 'danger';
  if (PENDING_PHONE_STATUSES.has(value)) return 'warning';
  return 'neutral';
}

export function phoneStatusIsBad(status: string | null | undefined): boolean {
  return BAD_PHONE_STATUSES.has((status ?? '').toUpperCase());
}

/** Template statuses that stop a template from being sent. */
const UNSENDABLE_TEMPLATE_STATUSES = new Set(['PAUSED', 'DISABLED']);

export function templateIsUnsendable(status: string | null | undefined): boolean {
  return UNSENDABLE_TEMPLATE_STATUSES.has((status ?? '').toUpperCase());
}

/** "FLAGGED" -> "Flagged", "RATE_LIMITED" -> "Rate limited". */
export function humanizeEnum(value: string | null | undefined): string {
  if (!value) return 'Unknown';
  const text = value.replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

interface HealthFields {
  qualityRating?: string | null;
  quality_rating?: string | null;
  phoneStatus?: string | null;
  phone_status?: string | null;
}

/**
 * Plain-language reasons a number deserves a warning before a campaign goes out; empty when there is nothing to
 * warn about. Used by the campaign page, which only warns and never blocks.
 */
export function numberHealthWarnings(channel: HealthFields): string[] {
  const warnings: string[] = [];
  const quality = (channel.qualityRating ?? channel.quality_rating ?? '').toUpperCase();
  const status = (channel.phoneStatus ?? channel.phone_status ?? '').toUpperCase();

  if (quality === 'RED') {
    warnings.push(
      'Quality rating is RED. Meta may restrict this number or lower its daily limit if recipients keep blocking or reporting your messages.',
    );
  } else if (quality === 'YELLOW') {
    warnings.push(
      'Quality rating is YELLOW. Send to engaged contacts only, or the rating may drop to RED.',
    );
  }
  if (phoneStatusIsBad(status)) {
    warnings.push(`Number status is ${humanizeEnum(status)}. Messages may not be delivered until Meta clears it.`);
  }
  return warnings;
}

/** Template category names as Meta spells them in change events. */
export function templateCategoryChanged(template: {
  category?: string | null;
  previous_category?: string | null;
}): boolean {
  return Boolean(
    template.previous_category && template.category && template.previous_category !== template.category,
  );
}
