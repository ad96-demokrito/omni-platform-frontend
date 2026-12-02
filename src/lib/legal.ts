/**
 * Contact details shown on the public legal pages. Override per deployment with VITE_* variables so the pages never
 * advertise a mailbox that does not exist (Meta reviewers email these).
 */
export const LEGAL_CONTACT = {
  privacyEmail: import.meta.env.VITE_PRIVACY_EMAIL || 'privacy@omni-platform.com',
  dpoEmail: import.meta.env.VITE_DPO_EMAIL || 'dpo@omni-platform.com',
  legalEmail: import.meta.env.VITE_LEGAL_EMAIL || 'legal@omni-platform.com',
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || 'support@omni-platform.com',
};

/** Single "last updated" date for the legal pages; bump it whenever their text changes. */
export const LEGAL_LAST_UPDATED = 'December 1, 2026';
